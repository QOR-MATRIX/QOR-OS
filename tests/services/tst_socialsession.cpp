// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include "services.h"

#include <QtCore/QMetaProperty>
#include <QtQml/QQmlComponent>
#include <QtQml/QQmlEngine>
#include <QtQml/QQmlExtensionPlugin>
#include <QtTest/QTest>

Q_IMPORT_QML_PLUGIN(QOR_ServicesPlugin)

class tst_SocialSession : public QObject
{
    Q_OBJECT

private Q_SLOTS:
    void offlineServicesDoNotDependOnSocial()
    {
        QQmlEngine engine;
        QQmlComponent probe(&engine);
        probe.setData(R"(import QtQml
            import QOR.Services
            QtObject { readonly property string initial: Services.social.sessionState })",
                      {});
        std::unique_ptr<QObject> object(probe.create());
        QVERIFY2(object, qPrintable(probe.errorString()));
        QCOMPARE(object->property("initial").toString(), u"unavailable");
        const auto *view = qor::Services::instance()->social();
        QCOMPARE(view->version(), 1);
        QCOMPARE(view->sessionState(), u"unavailable");
        QVERIFY(!view->ready());
        QCOMPARE(view->messageRevision(), 0U);
        const auto *meta = view->metaObject();
        for (const char *name : { "version", "sessionState", "ready", "messageRevision" }) {
            const int index = meta->indexOfProperty(name);
            QVERIFY(index >= 0);
            QVERIFY(!meta->property(index).isWritable());
        }
    }

    void onlyCurrentWelcomeAllowsScopedEvents()
    {
        qor::SocialSession view;
        const auto owner = view.bindOwner(1);
        QCOMPARE(view.beginConnection(owner), 0U);
        view.sessionStatus(owner, u"active");
        const auto first = view.beginConnection(owner);
        const auto second = view.beginConnection(owner);
        QVERIFY(first && second && first != second);
        view.welcome(first);
        view.event(second, u"message.created");
        QVERIFY(!view.ready());
        QCOMPARE(view.messageRevision(), 0U);
        view.welcome(second);
        view.disconnected(first);
        view.sessionStatus(owner, u"active");
        QVERIFY(view.ready());
        view.event(first, u"message.created");
        view.event(second, u"other");
        QCOMPARE(view.messageRevision(), 0U);
        view.event(second, u"message.created");
        QCOMPARE(view.messageRevision(), 1U);
        view.disconnected(second);
        view.welcome(second);
        view.event(second, u"message.created");
        QCOMPARE(view.sessionState(), u"active");
        QVERIFY(!view.ready());
        QCOMPARE(view.messageRevision(), 0U);
    }

    void switchingAndSigningOutRetireOldCallbacks()
    {
        qor::SocialSession view;
        const auto a = view.bindOwner(1);
        view.sessionStatus(a, u"active");
        const auto socketA = view.beginConnection(a);
        view.welcome(socketA);
        view.event(socketA, u"message.created");
        const auto b = view.bindOwner(1);
        QCOMPARE(view.sessionState(), u"unavailable");
        QCOMPARE(view.messageRevision(), 0U);
        view.sessionStatus(a, u"active");
        QCOMPARE(view.beginConnection(a), 0U);
        view.sessionStatus(b, u"active");
        const auto socketB = view.beginConnection(b);
        view.welcome(socketA);
        view.hostDisconnected(a);
        QVERIFY(!view.ready());
        view.welcome(socketB);
        view.event(socketB, u"message.created");
        QCOMPARE(view.messageRevision(), 1U);
        view.sessionStatus(b, u"signed_out");
        view.sessionStatus(b, u"active");
        view.welcome(socketB);
        view.event(socketB, u"message.created");
        QCOMPARE(view.sessionState(), u"signed_out");
        QVERIFY(!view.ready());
        QCOMPARE(view.messageRevision(), 0U);
        view.hostDisconnected(b);
        QCOMPARE(view.sessionState(), u"unavailable");
    }

    void unsupportedOrLostEvidenceClosesTheGate()
    {
        qor::SocialSession view;
        for (const auto state : { u"unavailable", u"unexpected" }) {
            const auto owner = view.bindOwner(1);
            view.sessionStatus(owner, u"active");
            const auto socket = view.beginConnection(owner);
            view.welcome(socket);
            view.sessionStatus(owner, state);
            view.welcome(socket);
            view.sessionStatus(owner, u"active");
            QCOMPARE(view.sessionState(), u"unavailable");
            QVERIFY(!view.ready());
        }
        const auto owner = view.bindOwner(1);
        view.sessionStatus(owner, u"active");
        const auto socket = view.beginConnection(owner);
        view.welcome(socket);
        QCOMPARE(view.bindOwner(2), 0U);
        view.sessionStatus(0, u"active");
        view.welcome(socket);
        QCOMPARE(view.sessionState(), u"unavailable");
        QVERIFY(!view.ready());
    }
};

QTEST_GUILESS_MAIN(tst_SocialSession)
#include "tst_socialsession.moc"
