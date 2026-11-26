// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#pragma once

#include <QtCore/QFutureWatcher>
#include <QtCore/QObject>

namespace qor {

// The device session already belongs to this Unix user. PAM reauthenticates
// that user when Prism is locked. No caller can supply an account or a grant.
class LocalUnlock : public QObject
{
    Q_OBJECT
    Q_PROPERTY(bool busy READ busy NOTIFY busyChanged FINAL)
public:
    explicit LocalUnlock(QObject *parent = nullptr);
    bool busy() const { return m_pending; }
    Q_INVOKABLE bool request(const QString &input);
    Q_INVOKABLE void invalidate();
    Q_INVOKABLE bool consumeGrant();

Q_SIGNALS:
    void completed();
    void busyChanged();

private:
    QFutureWatcher<bool> m_result;
    bool m_pending = false;
    bool m_cancelled = false;
    bool m_granted = false;
};

} // namespace qor
