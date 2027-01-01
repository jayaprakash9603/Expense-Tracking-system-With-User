package com.jaya.common.service.client;

import com.jaya.common.dto.UserDTO;

import java.util.List;

public interface IUserServiceClient {

    UserDTO getUserProfile(String jwt);

    UserDTO getUserById(Integer userId);

    List<UserDTO> getAllUsers();

    UserDTO findUserByEmail(String email);
}
