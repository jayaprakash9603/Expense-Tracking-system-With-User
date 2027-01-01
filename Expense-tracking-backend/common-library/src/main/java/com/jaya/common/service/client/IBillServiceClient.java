package com.jaya.common.service.client;

import com.jaya.common.dto.BillDTO;

import java.util.List;

public interface IBillServiceClient {

    String exportUserBillsToExcel(String jwt, String filePath);

    List<BillDTO> getAllBills(String jwt, Integer targetId);
}
