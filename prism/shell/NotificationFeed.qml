// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import QtQml
import QtQml.Models

Connections {
    required property bool suppressBanners
    readonly property ListModel banners: ListModel {}
    readonly property ListModel history: ListModel {}

    function onPosted(id: int, appId: string, title: string, body: string, icon: string) {
        const entry = { nid: id, appId: appId, title: title, body: body, icon: icon, time: Date.now() };
        history.insert(0, entry);
        if (history.count > 30)
            history.remove(history.count - 1);
        if (suppressBanners)
            return;
        banners.insert(0, entry);
        if (banners.count > 4)
            banners.remove(banners.count - 1);
    }

    function onDismissed(id: int) {
        removeById(history, id);
        removeBanner(id);
    }

    function removeBanner(nid: int) {
        removeById(banners, nid);
    }

    function removeById(model: ListModel, nid: int) {
        for (let i = 0; i < model.count; ++i) {
            if (model.get(i).nid === nid) {
                model.remove(i);
                return;
            }
        }
    }
}
