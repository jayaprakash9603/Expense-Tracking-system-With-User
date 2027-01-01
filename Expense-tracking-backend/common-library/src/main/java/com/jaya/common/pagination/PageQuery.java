package com.jaya.common.pagination;

import com.jaya.common.util.CommonConstants;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageQuery {
    @Min(0)
    @Builder.Default
    private int page = CommonConstants.Pagination.DEFAULT_PAGE;
    @Min(1)
    @Max(CommonConstants.Pagination.MAX_SIZE)
    @Builder.Default
    private int size = CommonConstants.Pagination.DEFAULT_SIZE;
    @Valid
    @Builder.Default
    private List<SortQuery> sorts = new ArrayList<>();
    @Valid
    @Builder.Default
    private List<FilterQuery> filters = new ArrayList<>();

    public PageQuery normalized() {
        int normalizedSize = size <= 0 ? CommonConstants.Pagination.DEFAULT_SIZE
                : Math.min(size, CommonConstants.Pagination.MAX_SIZE);
        return PageQuery.builder().page(Math.max(page, 0)).size(normalizedSize)
                .sorts(sorts == null ? new ArrayList<>() : sorts.stream().map(SortQuery::normalized).toList())
                .filters(filters == null ? new ArrayList<>() : filters.stream().map(FilterQuery::normalized).toList())
                .build();
    }
}
