// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include "localunlock.h"

#include "pamauth.h"

#include <QtConcurrent/QtConcurrentRun>
#include <QtCore/QString>

#include <algorithm>
#include <utility>

namespace qor {

LocalUnlock::LocalUnlock(QObject *parent) : QObject(parent)
{
    connect(&m_result, &QFutureWatcher<bool>::finished, this, [this] {
        if (!m_cancelled) {
            m_granted = m_result.result();
            Q_EMIT completed();
            m_granted = false; // Only the current lock screen may consume this completion.
        }
        m_pending = false;
        Q_EMIT busyChanged();
    });
}

bool LocalUnlock::request(const QString &input)
{
    if (m_pending || input.isEmpty() || input.size() > 512 || input.contains(QChar::Null))
        return false;
    m_granted = false;
    m_cancelled = false;
    m_pending = true;
    Q_EMIT busyChanged();
    m_result.setFuture(QtConcurrent::run([bytes = input.toUtf8()]() mutable {
        const bool accepted = authenticateCurrentUser(bytes.constData());
        std::fill_n(static_cast<volatile char *>(bytes.data()), bytes.size(), char(0));
        return accepted;
    }));
    return true;
}

void LocalUnlock::invalidate()
{
    m_cancelled = true;
    m_granted = false;
}

bool LocalUnlock::consumeGrant() { return std::exchange(m_granted, false); }

} // namespace qor
