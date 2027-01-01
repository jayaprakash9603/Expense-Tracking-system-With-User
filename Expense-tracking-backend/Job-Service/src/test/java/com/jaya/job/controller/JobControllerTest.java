package com.jaya.job.controller;

import com.jaya.common.dto.UserDTO;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.job.dto.JobDtos.*;
import com.jaya.job.model.JobStatus;
import com.jaya.job.service.JobService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.time.Instant;
import java.util.List;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(JobController.class)
class JobControllerTest {
    @Autowired MockMvc mvc;
    @MockBean JobService service;
    @MockBean IUserServiceClient users;

    @Test
    void createResolvesOwnerAndReturnsCreated() throws Exception {
        when(users.getUserProfile("Bearer token")).thenReturn(UserDTO.minimal(7, "a@example.com"));
        when(service.create(eq(7), any())).thenReturn(job(7));
        mvc.perform(post("/api/v1/jobs").header("Authorization", "Bearer token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"type\":\"EXPORT\",\"idempotencyKey\":\"req-1\"}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.data.ownerId").value(7));
    }

    @Test
    void missingOwnerIsUnauthorized() throws Exception {
        when(users.getUserProfile(anyString())).thenReturn(null);
        mvc.perform(get("/api/v1/jobs/abc").header("Authorization", "Bearer token"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(service);
    }

    @Test
    void invalidCreateRequestIsRejected() throws Exception {
        mvc.perform(post("/api/v1/jobs").header("Authorization", "Bearer token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"type\":\"\"}"))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(users, service);
    }

    private JobResponse job(Integer owner) {
        return new JobResponse("id", owner, "EXPORT", JobStatus.QUEUED, "req-1", null, 0,
                Instant.now(), Instant.now());
    }
}
