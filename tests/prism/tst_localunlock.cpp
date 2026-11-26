// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include "localunlock.h"
#include "pamauth.h"

#include <QtTest/QSignalSpy>
#include <QtTest/QTest>
#include <string_view>

// Link-time fake for the OS conversation. This executable cannot contact PAM.
bool qor::authenticateCurrentUser(const char *input) { return std::string_view(input) == "accepted fixture"; }

class tst_LocalUnlock : public QObject
{
    Q_OBJECT
private Q_SLOTS:
    void rejectedInputCannotUnlock()
    {
        qor::LocalUnlock gate;
        QSignalSpy finished(&gate, &qor::LocalUnlock::completed);
        QVERIFY(!gate.request(QString()));
        QVERIFY(gate.request(QStringLiteral("denied fixture")));
        bool granted = true;
        connect(&gate, &qor::LocalUnlock::completed, this, [&] { granted = gate.consumeGrant(); });
        QTRY_COMPARE(finished.size(), 1);
        QVERIFY(!granted);
    }

    void onlyOneCurrentCompletionIsConsumable()
    {
        qor::LocalUnlock gate;
        int grants = 0;
        connect(&gate, &qor::LocalUnlock::completed, this, [&] {
            grants += gate.consumeGrant() ? 1 : 0;
            QVERIFY(!gate.consumeGrant());
        });
        QVERIFY(gate.request(QStringLiteral("accepted fixture")));
        QVERIFY(!gate.request(QStringLiteral("accepted fixture")));
        gate.invalidate();
        QTRY_VERIFY(!gate.busy());
        QCOMPARE(grants, 0);
        QVERIFY(gate.request(QStringLiteral("accepted fixture")));
        QTRY_COMPARE(grants, 1);
        QVERIFY(!gate.consumeGrant());
    }
};

QTEST_GUILESS_MAIN(tst_LocalUnlock)
#include "tst_localunlock.moc"
