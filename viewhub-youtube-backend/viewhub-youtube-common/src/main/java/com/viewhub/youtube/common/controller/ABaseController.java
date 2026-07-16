package com.viewhub.youtube.common.controller;

import com.viewhub.youtube.common.entity.vo.ResponseVO;
import com.viewhub.youtube.common.enums.ResponseCode;
import com.viewhub.youtube.common.exception.BusinessException;

public class ABaseController {

    protected static final String STATUS_SUCCESS = "success";
    protected static final String STATUS_ERROR = "error";

    protected <T> ResponseVO<T> getSuccessResponseVO(T t) {
        ResponseVO<T> responseVO = new ResponseVO<>();
        responseVO.setCode(ResponseCode.CODE_200.getCode());
        responseVO.setInfo(ResponseCode.CODE_200.getMessage());
        responseVO.setData(t);
        return responseVO;
    }

    protected ResponseVO<Void> getSuccessResponseVO() {
        return getSuccessResponseVO(null);
    }

    protected <T> ResponseVO<T> getBusinessErrorResponseVO(BusinessException e, T t) {
        ResponseVO<T> vo = new ResponseVO<>();
        Integer code = e.getCode() == null ? ResponseCode.CODE_600.getCode() : e.getCode();
        vo.setCode(code);
        vo.setInfo(e.getMessage());
        vo.setData(t);
        return vo;
    }
}