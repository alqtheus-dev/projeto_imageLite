package io.github.theusdev.imageliteapi.modules.users.controller;

import io.github.theusdev.imageliteapi.modules.users.controller.dto.UserDTO;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public User mapToUser(UserDTO userDTO){
        User user = new User();
        user.setEmail(userDTO.getEmail());
        user.setName(userDTO.getName());
        user.setPassword(userDTO.getPassword());
        return user;
    }

}
