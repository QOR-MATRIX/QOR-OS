// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#pragma once

#include <QtCore/QObject>
#include <QtCore/QString>
#include <QtQml/qqmlregistration.h>

namespace qor {

// Read-only Prism view. Only a trusted native adapter on this object's thread
// may feed the ordered lifecycle observations. Tickets never cross into QML.
class SocialSession : public QObject
{
    Q_OBJECT
    QML_ANONYMOUS
    Q_PROPERTY(int version READ version CONSTANT FINAL)
    Q_PROPERTY(QString sessionState READ sessionState NOTIFY changed FINAL)
    Q_PROPERTY(bool ready READ ready NOTIFY changed FINAL)
    Q_PROPERTY(quint64 messageRevision READ messageRevision NOTIFY changed FINAL)

public:
    using QObject::QObject;
    int version() const { return 1; }
    QString sessionState() const { return m_state; }
    bool ready() const { return m_ready; }
    quint64 messageRevision() const { return m_revision; }

    // Bind once per current lifecycle owner, including on a profile switch.
    quint64 bindOwner(int version);
    void sessionStatus(quint64 owner, QStringView state);
    void hostDisconnected(quint64 owner);

    // A fresh ticket is required for each socket attempt, including retries.
    quint64 beginConnection(quint64 owner);
    void welcome(quint64 connection);
    void event(quint64 connection, QStringView kind);
    void disconnected(quint64 connection);

Q_SIGNALS:
    void changed();

private:
    void reset(QStringView state);

    quint64 m_serial = 0;
    quint64 m_owner = 0;
    quint64 m_connection = 0;
    bool m_acceptStatus = false;
    QString m_state = QStringLiteral("unavailable");
    bool m_ready = false;
    quint64 m_revision = 0;
};

} // namespace qor
