package com.jaya.common.service.client;

import com.jaya.common.dto.CategoryDTO;

import java.util.List;

public interface ICategoryServiceClient {

    CategoryDTO getById(Integer categoryId, Integer userId);

    List<CategoryDTO> getByName(String categoryName, Integer userId);

    CategoryDTO create(CategoryDTO category, Integer userId);

    CategoryDTO save(CategoryDTO category);

    List<CategoryDTO> getAllForUser(Integer userId);
}
