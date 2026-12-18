// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import QtQuick
import QtTest
import "../../apps/qonsole" as Qonsole

Item {
    id: container
    width: 960
    height: 640
    Component { id: source; Qonsole.Launcher { width: 960; height: 640 } }
    TestCase {
        name: "QonsolePrototype"
        when: windowShown
        property var launcher
        property var level

        function init() {
            launcher = createTemporaryObject(source, container);
            verify(launcher !== null);
            tryVerify(() => findChild(launcher, "openSample").activeFocus);
            level = findChild(launcher, "prototypeLevel");
            verify(level !== null);
        }

        function action(name) {
            compare(launcher.dispatch(name), true);
        }

        function create() {
            action("right");
            action("right");
            verify(findChild(launcher, "createPrototype").activeFocus);
            action("confirm");
            compare(launcher.page, "create");
            compare(level.mode, "edit");
            verify(findChild(launcher, "prototypeEditorGrid").activeFocus);
        }

        function playFromGrid() {
            for (let i = level.cursorY; i < level.rows - 1; ++i) action("down");
            action("down");
            verify(findChild(launcher, "prototypePlayButton").activeFocus);
            action("confirm");
            compare(level.mode, "play");
            verify(findChild(launcher, "prototypePlayer").activeFocus);
        }

        function test_edit_play_goal_and_exact_back_focus() {
            const createCard = findChild(launcher, "createPrototype");
            create();
            const tile = findChild(launcher, "prototypeTile10");
            compare(tile.color.toString(), "#51415f");
            action("confirm");
            compare(level.isWall(3, 1), false);
            compare(tile.color.toString(), "#171922");
            const playCard = findChild(launcher, "prototypePlayButton");
            playFromGrid();
            for (let i = 0; i < 4; ++i) action("right");
            compare(level.playerX, 5);
            compare(level.playerY, 1);
            compare(level.won, true);
            action("back");
            compare(level.mode, "edit");
            compare(findChild(launcher, "prototypePlayButton"), playCard);
            verify(playCard.activeFocus);
            compare(level.cursorX, 3);
            compare(level.cursorY, 4);
            action("back");
            compare(launcher.page, "home");
            compare(findChild(launcher, "createPrototype"), createCard);
            verify(createCard.activeFocus);
            action("confirm");
            compare(level.mode, "edit");
            compare(level.isWall(3, 1), false);
        }

        function test_wall_collision_uses_the_edited_level() {
            create();
            playFromGrid();
            action("right");
            action("right");
            compare(level.playerX, 2); // The original obstacle blocks column 3.
            action("back");
            action("up"); // Return from Play button to the last grid cursor.
            for (let i = 0; i < 3; ++i) action("up");
            compare(level.cursorX, 3);
            compare(level.cursorY, 1);
            action("confirm");
            playFromGrid();
            compare(level.playerX, 1);
            action("right");
            action("right");
            compare(level.playerX, 3); // The removed obstacle is now traversable.
        }

        function test_border_start_and_goal_are_fixed() {
            create();
            action("left"); action("left"); action("confirm");
            compare(level.isWall(1, 1), false);
            for (let i = 0; i < 4; ++i) action("right");
            action("confirm");
            compare(level.isWall(5, 1), false);
            action("up"); action("confirm");
            compare(level.isWall(5, 0), true);
            for (let i = 0; i < 10; ++i) { action("up"); action("left"); }
            compare(level.cursorX, 0);
            compare(level.cursorY, 0);
            action("confirm");
            compare(level.isWall(0, 0), true);
        }

        function test_repeated_play_back_retains_edits_and_focus() {
            create(); action("confirm"); playFromGrid();
            const playCard = findChild(launcher, "prototypePlayButton");
            for (let i = 0; i < 5; ++i) {
                action("back");
                compare(level.mode, "edit");
                verify(playCard.activeFocus);
                compare(level.isWall(3, 1), false);
                if (i < 4) { action("confirm"); compare(level.mode, "play"); }
            }
        }

        function test_keyboard_uses_the_same_create_flow() {
            keyClick(Qt.Key_Right); keyClick(Qt.Key_Right); keyClick(Qt.Key_Return);
            compare(launcher.page, "create");
            keyClick(Qt.Key_Return);
            compare(level.isWall(3, 1), false);
            for (let i = 0; i < 4; ++i) keyClick(Qt.Key_Down);
            verify(findChild(launcher, "prototypePlayButton").activeFocus);
            keyClick(Qt.Key_Return);
            for (let i = 0; i < 4; ++i) keyClick(Qt.Key_Right);
            compare(level.won, true);
            keyClick(Qt.Key_Escape);
            verify(findChild(launcher, "prototypePlayButton").activeFocus);
            keyClick(Qt.Key_Escape);
            verify(findChild(launcher, "createPrototype").activeFocus);
        }

        function test_unknown_action_does_not_edit_or_move() {
            create();
            const original = JSON.stringify(level.walls);
            compare(launcher.dispatch("unknown"), false);
            compare(JSON.stringify(level.walls), original);
            compare(level.cursorX, 3);
            playFromGrid();
            compare(launcher.dispatch("unknown"), false);
            compare(level.playerX, 1);
            compare(level.playerY, 1);
        }
    }
}
