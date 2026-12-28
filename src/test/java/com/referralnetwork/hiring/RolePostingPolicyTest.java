package com.referralnetwork.hiring;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RolePostingPolicyTest {
    @Test
    void allowsHrForTheirOwnCompany() {
        assertTrue(RolePostingPolicy.permits(true, 10L, 10L));
    }

    @Test
    void deniesProfessionalsAndMissingOrUnrelatedMemberships() {
        assertFalse(RolePostingPolicy.permits(false, 10L, 10L));
        assertFalse(RolePostingPolicy.permits(true, null, 10L));
        assertFalse(RolePostingPolicy.permits(true, 11L, 10L));
    }
}
