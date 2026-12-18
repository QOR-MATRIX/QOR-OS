// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
pragma ComponentBehavior: Bound

import QtQuick

// One original, session-only level. This does not load or launch QQ Studio.
FocusScope {
    id: level
    objectName: "prototypeLevel"
    property string mode: "edit"
    readonly property int columns: 7
    readonly property int rows: 5
    readonly property int startX: 1
    readonly property int startY: 1
    readonly property int goalX: 5
    readonly property int goalY: 1
    property int cursorX: 3
    property int cursorY: 1
    property int playerX: startX
    property int playerY: startY
    readonly property bool won: playerX === goalX && playerY === goalY
    property var walls: [1, 1, 1, 1, 1, 1, 1,
                         1, 0, 0, 1, 0, 0, 1,
                         1, 0, 0, 1, 0, 0, 1,
                         1, 0, 0, 0, 0, 0, 1,
                         1, 1, 1, 1, 1, 1, 1]
    signal exitRequested()

    function isWall(x: int, y: int): bool {
        return x < 0 || y < 0 || x >= columns || y >= rows || walls[y * columns + x] === 1;
    }

    function editable(x: int, y: int): bool {
        return x > 0 && y > 0 && x < columns - 1 && y < rows - 1
            && !(x === startX && y === startY) && !(x === goalX && y === goalY);
    }

    function openEditor() {
        mode = "edit";
        board.forceActiveFocus(Qt.OtherFocusReason);
    }

    function startPlay() {
        playerX = startX;
        playerY = startY;
        mode = "play";
        board.forceActiveFocus(Qt.OtherFocusReason);
    }

    function dispatch(action: string): bool {
        if (mode === "play") {
            if (action === "back") {
                mode = "edit";
                playButton.forceActiveFocus(Qt.OtherFocusReason);
                return true;
            }
            let x = playerX;
            let y = playerY;
            if (action === "left") --x;
            else if (action === "right") ++x;
            else if (action === "up") --y;
            else if (action === "down") ++y;
            else return false;
            if (!isWall(x, y)) {
                playerX = x;
                playerY = y;
            }
            return true;
        }
        if (action === "back") {
            exitRequested();
            return true;
        }
        if (playButton.activeFocus) {
            if (action === "confirm") startPlay();
            else if (action === "up") board.forceActiveFocus(Qt.OtherFocusReason);
            else return action === "down" || action === "left" || action === "right";
            return true;
        }
        if (action === "left") cursorX = Math.max(0, cursorX - 1);
        else if (action === "right") cursorX = Math.min(columns - 1, cursorX + 1);
        else if (action === "up") cursorY = Math.max(0, cursorY - 1);
        else if (action === "down") {
            if (cursorY === rows - 1) playButton.forceActiveFocus(Qt.OtherFocusReason);
            else ++cursorY;
        } else if (action === "confirm") {
            if (editable(cursorX, cursorY)) {
                const next = walls.slice();
                const index = cursorY * columns + cursorX;
                next[index] = next[index] === 1 ? 0 : 1;
                walls = next;
            }
        } else return false;
        return true;
    }

    Text {
        anchors.horizontalCenter: parent.horizontalCenter
        y: 112
        text: level.mode === "edit" ? qsTr("Prototype · Edit one level")
            : level.won ? qsTr("Prototype · Goal reached! Circle / Esc returns to edit")
            : qsTr("Prototype · Reach G; walls block movement")
        textFormat: Text.PlainText
        color: "#b9b6cc"
        font.pixelSize: 16
    }
    FocusScope {
        id: board
        objectName: level.mode === "edit" ? "prototypeEditorGrid" : "prototypePlayer"
        anchors.horizontalCenter: parent.horizontalCenter
        y: 140
        width: 332
        height: 236
        Accessible.role: Accessible.Pane
        Accessible.name: level.mode === "edit"
            ? qsTr("Prototype tile editor, column %1 row %2").arg(level.cursorX).arg(level.cursorY)
            : qsTr("Prototype player, column %1 row %2").arg(level.playerX).arg(level.playerY)
        Grid {
            columns: level.columns
            spacing: 4
            Repeater {
                model: level.columns * level.rows
                delegate: Rectangle {
                    id: cell
                    required property int index
                    objectName: "prototypeTile" + index
                    readonly property int tileX: index % level.columns
                    readonly property int tileY: Math.floor(index / level.columns)
                    width: 44
                    height: 44
                    color: level.isWall(tileX, tileY) ? "#51415f" : "#171922"
                    border.width: level.mode === "edit" && board.activeFocus
                        && level.cursorX === tileX && level.cursorY === tileY ? 3 : 1
                    border.color: border.width === 3 ? "#f7d66e" : "#484451"
                    Text {
                        anchors.centerIn: parent
                        text: cell.tileX === level.startX && cell.tileY === level.startY ? "S"
                            : cell.tileX === level.goalX && cell.tileY === level.goalY ? "G" : ""
                        textFormat: Text.PlainText
                        color: "#b9b6cc"
                        font.pixelSize: 20
                    }
                    Rectangle {
                        anchors.centerIn: parent
                        width: 24
                        height: 24
                        color: "#7ee0bd"
                        visible: level.mode === "play" && level.playerX === cell.tileX && level.playerY === cell.tileY
                    }
                }
            }
        }
    }
    Rectangle {
        id: playButton
        objectName: "prototypePlayButton"
        anchors.horizontalCenter: parent.horizontalCenter
        y: 396
        width: 264
        height: 58
        radius: 12
        visible: level.mode === "edit"
        color: activeFocus ? "#302744" : "#171922"
        border.width: activeFocus ? 4 : 1
        border.color: activeFocus ? "#c9b4ff" : "#484451"
        Accessible.role: Accessible.Button
        Accessible.name: qsTr("Play edits · Prototype")
        Accessible.onPressAction: level.startPlay()
        Text {
            anchors.centerIn: parent
            text: qsTr("Play edits")
            textFormat: Text.PlainText
            color: "#f4f4fa"
            font.pixelSize: 22
        }
    }
    Text {
        anchors.horizontalCenter: parent.horizontalCenter
        anchors.bottom: parent.bottom
        anchors.bottomMargin: 24
        width: parent.width - 64
        horizontalAlignment: Text.AlignHCenter
        wrapMode: Text.WordWrap
        text: (level.mode === "edit"
            ? qsTr("D-pad: tile · Cross / Enter: toggle · Down beyond grid: Play · Circle / Esc: Home")
            : qsTr("D-pad: move · Circle / Esc: Back to editor"))
            + "\n" + qsTr("Prototype · Edits last until this app closes; S, G and the border are fixed")
        textFormat: Text.PlainText
        color: "#b9b6cc"
        font.pixelSize: 14
    }
}
