package com.jaya.job.service;

import com.jaya.job.dto.JobDtos.*;
import com.jaya.job.model.Job;
import com.jaya.job.model.JobStatus;
import com.jaya.job.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {
    @Mock JobRepository jobs;
    @Mock JobResultRepository results;
    @Mock JobErrorRepository errors;
    @Mock JobArtifactRepository artifacts;
    @InjectMocks JobService service;

    @Test
    void idempotencyReturnsExistingOwnerJob() {
        Job existing = job(7);
        when(jobs.findByOwnerIdAndIdempotencyKey(7, "same")).thenReturn(Optional.of(existing));
        JobResponse response = service.create(7, new CreateJobRequest("EXPORT", "same", null));
        assertThat(response.id()).isEqualTo(existing.getId());
        verify(jobs, never()).save(any());
    }

    @Test
    void differentOwnerCannotReadJob() {
        when(jobs.findByIdAndOwnerId("missing", 8)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.get(8, "missing"))
                .hasMessageContaining("Job not found");
    }

    @Test
    void terminalJobCannotBeTransitioned() {
        Job existing = job(7);
        existing.setStatus(JobStatus.SUCCEEDED);
        when(jobs.findByIdAndOwnerId(existing.getId(), 7)).thenReturn(Optional.of(existing));
        assertThatThrownBy(() -> service.updateStatus(7, existing.getId(),
                new StatusRequest(JobStatus.RUNNING, null)))
                .hasMessageContaining("Invalid job status transition");
    }

    private Job job(Integer owner) {
        Job job = new Job();
        job.setOwnerId(owner);
        job.setType("EXPORT");
        return job;
    }
}
