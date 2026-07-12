package com.viewhub.youtube.account.controller;


import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RequestMapping("/api/account")
@RestController
public class TestController {


    @RequestMapping("/test")
    public String test(){
        return "hello viewhub!!!";
    }
}
