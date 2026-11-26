// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import QtTest
import QOR.Services

TestCase {
    name: "AppOpen"

    SignalSpy {
        id: requests
        target: Intents
        signalName: "requested"
    }

    function init() {
        verify(requests.valid);
        requests.clear();
    }

    function test_explicitTargetSurvivesForwardedArguments() {
        const forwarded = { id: "notes", page: "display" };
        Intents.openApp("settings", forwarded);
        compare(requests.count, 1);
        const [action, payload] = requests.signalArguments[0];
        compare(action, "app.open");
        compare(payload.id, "settings");
        compare(payload.page, "display");
        compare(forwarded.id, "notes");
    }

    function test_targetWithoutArguments() {
        Intents.openApp("files");
        compare(requests.count, 1);
        compare(requests.signalArguments[0][1].id, "files");
    }
}
