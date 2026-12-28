package com.referralnetwork.hiring;

import jakarta.persistence.*;

@Entity
class JobRole {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private long companyId;
    @Column(length = 100)
    private String title;

    protected JobRole() {}

    JobRole(long companyId, String title) {
        this.companyId = companyId;
        this.title = title;
    }

    String title() {
        return title;
    }
}
