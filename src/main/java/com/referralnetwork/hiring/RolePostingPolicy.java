package com.referralnetwork.hiring;

final class RolePostingPolicy {
    static boolean permits(boolean hr, Long membershipCompany, long requestedCompany) {
        return hr && membershipCompany != null && membershipCompany == requestedCompany;
    }
}
