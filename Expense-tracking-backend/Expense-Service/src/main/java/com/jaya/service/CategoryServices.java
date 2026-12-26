package com.jaya.service;

import com.jaya.common.dto.CategoryDTO;
import com.jaya.models.ExpenseCategory;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "CATEGORY-SERVICE", url = "${category.service.url:http://localhost:6008}", contextId = "expenseCategoryClient", configuration = com.jaya.service.feign.InternalServiceFeignConfiguration.class)
public interface CategoryServices {

    @GetMapping("/api/categories/internal/get-by-id-with-service")
    CategoryDTO getById(@RequestParam Integer categoryId, @RequestParam Integer userId) throws Exception;

    @GetMapping("/api/categories/internal/get-by-name-with-service")
    List<CategoryDTO> getByName(@RequestParam String categoryName, @RequestParam Integer userId) throws Exception;

    @PostMapping("/api/categories/internal/create-category-with-service")
    CategoryDTO create(@RequestBody ExpenseCategory category, @RequestParam Integer userId) throws Exception;

    @PostMapping("/api/categories/internal/save")
    CategoryDTO save(@RequestBody ExpenseCategory category) throws Exception;

    @GetMapping("/api/categories/internal/get-all-for-users")
    List<CategoryDTO> getAllForUser(@RequestParam Integer userId) throws Exception;
}

