package com.viewhub.youtube.common.entity.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResponseVO<T> {
    private Integer code;
    private T data;
    private String info;

    public static <T> ResponseVO<T> success(T data) {
        return new ResponseVO<>(200, data, "success");
    }

    public static <T> ResponseVO<T> success(T data, String info) {
        return new ResponseVO<>(200, data, info);
    }

    public static <T> ResponseVO<T> fail(Integer code, String info) {
        return new ResponseVO<>(code, null, info);
    }
}