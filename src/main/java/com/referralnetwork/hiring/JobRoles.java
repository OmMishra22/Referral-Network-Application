package com.referralnetwork.hiring;

import java.util.List;
import org.springframework.data.repository.Repository;

interface JobRoles extends Repository<JobRole, Long> {
    JobRole save(JobRole role);
    List<JobRole> findTop10ByCompanyIdOrderByIdDesc(long companyId);
}
