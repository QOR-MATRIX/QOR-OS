// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#include "pamauth.h"

#include <pwd.h>
#include <security/pam_appl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <cerrno>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>

namespace {

struct Prompt
{
    const char *input;
    bool answered = false;
};

int converse(int count, const pam_message **messages, pam_response **out, void *data)
{
    if (!messages || !out || !data || count < 1 || count > PAM_MAX_NUM_MSG)
        return PAM_CONV_ERR;
    *out = nullptr;
    auto &prompt = *static_cast<Prompt *>(data);
    int secretIndex = -1;
    for (int i = 0; i < count; ++i) {
        if (!messages[i])
            return PAM_CONV_ERR;
        switch (messages[i]->msg_style) {
        case PAM_TEXT_INFO:
        case PAM_ERROR_MSG: break;
        case PAM_PROMPT_ECHO_OFF:
            if (prompt.answered || secretIndex >= 0)
                return PAM_CONV_ERR;
            secretIndex = i;
            break;
        default: return PAM_CONV_ERR;
        }
    }
    auto *replies = static_cast<pam_response *>(std::calloc(size_t(count), sizeof(pam_response)));
    if (!replies)
        return PAM_BUF_ERR;
    if (secretIndex >= 0) {
        replies[secretIndex].resp = strdup(prompt.input);
        if (!replies[secretIndex].resp) {
            std::free(replies);
            return PAM_BUF_ERR;
        }
        prompt.answered = true;
    }
    *out = replies;
    return PAM_SUCCESS;
}

} // namespace

namespace qor {

bool authenticateCurrentUser(const char *input)
{
    const uid_t uid = getuid();
    if (!input || !*input || uid == 0 || uid != geteuid())
        return false;
    // Refuse PAM's fallback to the general "other" service on an incomplete image.
    struct stat policy {};
    if (lstat("/usr/lib/pam.d/qor-prism-lock", &policy) != 0 || !S_ISREG(policy.st_mode) || policy.st_uid != 0
        || (policy.st_mode & (S_IWGRP | S_IWOTH)))
        return false;
    std::vector<char> buffer(16384);
    passwd entry {};
    passwd *found = nullptr;
    int lookup = 0;
    while ((lookup = getpwuid_r(uid, &entry, buffer.data(), buffer.size(), &found)) == ERANGE
           && buffer.size() < 1048576)
        buffer.resize(buffer.size() * 2);
    if (lookup || !found || !entry.pw_name || entry.pw_uid != uid)
        return false;
    const std::string account(entry.pw_name);
    Prompt prompt { input };
    const pam_conv conversation { converse, &prompt };
    pam_handle_t *transaction = nullptr;
    int rc = pam_start("qor-prism-lock", account.c_str(), &conversation, &transaction);
    if (rc != PAM_SUCCESS)
        return false;
    rc = pam_authenticate(transaction, PAM_DISALLOW_NULL_AUTHTOK);
    if (rc == PAM_SUCCESS)
        rc = pam_acct_mgmt(transaction, PAM_DISALLOW_NULL_AUTHTOK);
    const void *user = nullptr;
    if (rc == PAM_SUCCESS)
        rc = pam_get_item(transaction, PAM_USER, &user);
    const bool current = rc == PAM_SUCCESS && prompt.answered && user && account == static_cast<const char *>(user);
    const int end = pam_end(transaction, rc);
    return current && end == PAM_SUCCESS;
}

} // namespace qor
