// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
pragma Singleton

import QtQml

// App → system requests ("intents"). Apps never reach into the shell; they
// ask for an outcome and the shell decides how to fulfil it. Actions:
//
//   app.open        { id, page? }     open or focus an app (optionally a page)
//   session.lock    {}                lock the session
//   shell.overview  {}                show Overview
//   shell.beam      { query? }        open Beam
//   shell.space     { index }         switch Space
//   widgets.add     { id }            put an installed Store widget on the desktop
//   widgets.edit    {}                edit the desktop's widgets
QtObject {
    signal requested(string action, var args)

    function request(action: string, args: var) {
        requested(action, args === undefined ? ({}) : args);
    }

    function openApp(id: string, args: var) {
        const payload = Object.assign({}, args, { id: id });
        request("app.open", payload);
    }
}
