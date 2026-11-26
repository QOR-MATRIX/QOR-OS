// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
pragma ComponentBehavior: Bound

import QtQuick
import QOR.Kit
import QOR.Services
import QOR.Apps

// Notification banners (top right) and the session notification history.
// Banners are suppressed — but still recorded — during Focus, on the lock
// screen and while Control Center is open.
Item {
    id: stack

    property Backdrop backdrop
    property bool suppressed: false
    readonly property alias history: feed.history

    signal activated(string appId)

    NotificationFeed {
        id: feed
        target: Services.notifications
        suppressBanners: stack.suppressed || Services.notifications?.doNotDisturb === true
    }

    ListView {
        id: list
        anchors.fill: parent
        model: feed.banners
        spacing: 10
        interactive: false
        opacity: stack.suppressed ? 0 : 1
        Behavior on opacity { NumberAnimation { duration: 180 } }

        displaced: Transition {
            NumberAnimation { properties: "y"; duration: 260; easing.type: Easing.OutCubic }
        }

        delegate: NotificationCard {
            required property int nid
            required property string appId
            required property string title
            required property string body
            required property string icon
            required property real time
            width: list.width
            backdrop: stack.backdrop
            notificationId: nid
            app: appId
            heading: title
            message: body
            glyph: icon
            postedAt: time
            onActivated: {
                stack.activated(appId);
                feed.removeBanner(nid);
            }
            onExpired: feed.removeBanner(nid)
        }
    }
}
