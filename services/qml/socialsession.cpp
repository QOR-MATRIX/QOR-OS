// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include "socialsession.h"

namespace qor {

void SocialSession::reset(QStringView state)
{
    m_connection = 0;
    const bool notify = m_state != state || m_ready;
    m_state = state.toString();
    m_ready = false;
    m_revision = 0;
    if (notify)
        Q_EMIT changed();
}

quint64 SocialSession::bindOwner(int version)
{
    const quint64 owner = version == this->version() ? ++m_serial : 0;
    m_owner = owner;
    m_acceptStatus = owner != 0;
    reset(u"unavailable");
    return owner;
}

void SocialSession::sessionStatus(quint64 owner, QStringView state)
{
    if (!owner || owner != m_owner || !m_acceptStatus)
        return;
    if (state == u"active") {
        if (m_state != state)
            reset(state);
        return;
    }
    m_acceptStatus = false;
    reset(state == u"signed_out" ? u"signed_out" : u"unavailable");
}

void SocialSession::hostDisconnected(quint64 owner)
{
    if (owner && owner == m_owner) {
        m_owner = 0;
        m_acceptStatus = false;
        reset(u"unavailable");
    }
}

quint64 SocialSession::beginConnection(quint64 owner)
{
    if (!owner || owner != m_owner || m_state != u"active")
        return 0;
    const quint64 connection = ++m_serial;
    m_connection = connection;
    if (m_ready) {
        m_ready = false;
        m_revision = 0;
        Q_EMIT changed();
    }
    return connection;
}

void SocialSession::welcome(quint64 connection)
{
    if (connection && connection == m_connection && !m_ready) {
        m_ready = true;
        Q_EMIT changed();
    }
}

void SocialSession::event(quint64 connection, QStringView kind)
{
    if (connection && connection == m_connection && m_ready && kind == u"message.created") {
        ++m_revision;
        Q_EMIT changed();
    }
}

void SocialSession::disconnected(quint64 connection)
{
    if (connection && connection == m_connection)
        reset(u"active");
}

} // namespace qor
