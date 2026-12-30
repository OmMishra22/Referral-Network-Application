package com.referralnetwork.network;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PracticeTest {
    @Test void requiresBothDedicatedSchemaAndLocalEndpoint() {
        String url="jdbc:mysql://127.0.0.1:3316/referral_practice";
        assertDoesNotThrow(()->PracticeAccounts.check(url,"referral_practice","practice_app"));
        assertThrows(IllegalStateException.class,()->PracticeAccounts.check(url,"referral_demo","practice_app"));
        assertThrows(IllegalStateException.class,()->PracticeAccounts.check(url.replace("127.0.0.1","remote"),"referral_practice","practice_app"));
        assertThrows(IllegalStateException.class,()->PracticeAccounts.check(url,"referral_practice","referral"));
    }
}
