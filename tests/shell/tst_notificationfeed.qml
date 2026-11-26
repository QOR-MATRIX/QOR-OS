// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import QtQuick
import QtTest
import "../../prism/shell" as Shell

TestCase {
    name: "NotificationFeed"

    QtObject {
        id: source
        signal posted(int id, string appId, string title, string body, string icon)
        signal dismissed(int id)
    }

    Component {
        id: component
        Shell.NotificationFeed {
            target: source
            suppressBanners: false
        }
    }

    function test_serviceWithdrawal_data() {
        return [
            { tag: "visible", suppressed: false, expired: false },
            { tag: "suppressed", suppressed: true, expired: false },
            { tag: "expired", suppressed: false, expired: true }
        ];
    }

    function test_serviceWithdrawal(data) {
        const feed = createTemporaryObject(component, this);
        verify(feed !== null);
        source.posted(7, "messages", "First", "Earlier message", "mail");
        feed.suppressBanners = data.suppressed;
        source.posted(11, "messages", "Second", "Later message", "mail");
        if (data.expired)
            feed.removeBanner(11);
        compare(feed.history.count, 2);
        compare(feed.banners.count, data.suppressed || data.expired ? 1 : 2);

        source.dismissed(11);
        compare(feed.history.count, 1);
        compare(feed.banners.count, 1);
        source.dismissed(11);
        source.dismissed(37);
        compare(feed.history.count, 1);
        compare(feed.history.get(0).nid, 7);
        compare(feed.banners.count, 1);
        compare(feed.banners.get(0).nid, 7);
    }
}
