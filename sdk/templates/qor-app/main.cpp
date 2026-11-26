// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include <QtCore/QTimer>
#include <QtGui/QGuiApplication>
#include <QtQuick/QQuickWindow>
#ifdef QOR_IN_TREE_SDK
#include "kit.h"
#include <QtQml/QQmlExtensionPlugin>
Q_IMPORT_QML_PLUGIN(QOR_KitPlugin)
Q_IMPORT_QML_PLUGIN(LumenPlugin)
Q_IMPORT_QML_PLUGIN(QOR_ServicesPlugin)
#endif
#include <QtQml/QQmlApplicationEngine>
#include <QtQuickControls2/QQuickStyle>

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);

    // On a QOR OS device the platform already selects Lumen; setting it here
    // keeps the app consistent when run from an IDE on another desktop.
#ifdef QOR_IN_TREE_SDK
    qor::Kit::initialize();
#endif
    QQuickStyle::setStyle(QStringLiteral("Lumen"));

    QQmlApplicationEngine engine;
    engine.loadFromModule("Hello.Lumen", "Main");
    if (engine.rootObjects().isEmpty())
        return 1;
    if (app.arguments().contains(QStringLiteral("--smoke"))) {
        auto *window = qobject_cast<QQuickWindow *>(engine.rootObjects().constFirst());
        if (!window || !window->isVisible() || window->title() != QStringLiteral("Hello, Lumen"))
            return 2;
        QObject::connect(window, &QQuickWindow::frameSwapped, &app, &QCoreApplication::quit, Qt::QueuedConnection);
        QTimer::singleShot(10000, &app, [] { QCoreApplication::exit(3); });
        window->update();
    }
    return app.exec();
}
