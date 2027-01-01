package com.jaya.common.service.client;

import com.jaya.common.dto.PaymentMethodDTO;

import java.util.List;

public interface IPaymentMethodServiceClient {

    List<PaymentMethodDTO> getAllPaymentMethods(Integer userId);

    PaymentMethodDTO save(PaymentMethodDTO paymentMethod);

    PaymentMethodDTO getByNameAndType(Integer userId, String name, String type);

    PaymentMethodDTO getByName(Integer userId, String name);
}
