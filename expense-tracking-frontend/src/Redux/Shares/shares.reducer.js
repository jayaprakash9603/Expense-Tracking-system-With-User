import { SHARES_ACTION_TYPES } from "./shares.actionTypes";

const initialState = {

  myShares: [],
  mySharesLoading: false,
  mySharesError: null,

  publicShares: [],
  publicSharesLoading: false,
  publicSharesError: null,
  publicSharesStats: null,

  sharedWithMe: [],
  sharedWithMeLoading: false,
  sharedWithMeError: null,
  sharedWithMeStats: null,

  friendSharedWithMe: [],
  friendSharedWithMeLoading: false,
  friendSharedWithMeError: null,

  toggleSaveLoading: false,

  currentShare: null,
  createShareLoading: false,
  createShareError: null,

  sharedData: null,
  sharedDataLoading: false,
  sharedDataError: null,

  paginatedData: {

    isValid: null,
    permission: null,
    resourceType: null,
    expiresAt: null,
    owner: null,
    shareName: null,
    totalCount: 0,
    countsByType: {},
    token: null,

    activeResourceType: "EXPENSE",

    currentSearch: "",

    itemsByType: {
      EXPENSE: {
        items: [],
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasMore: false,
      },
      CATEGORY: {
        items: [],
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasMore: false,
      },
      BUDGET: {
        items: [],
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasMore: false,
      },
      BILL: {
        items: [],
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasMore: false,
      },
      PAYMENT_METHOD: {
        items: [],
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasMore: false,
      },
    },
    warnings: [],
  },
  paginatedDataLoading: false,
  paginatedDataError: null,
  loadMoreLoading: false,

  addedItems: {

    byToken: {},
    loading: false,
    error: null,
  },

  validation: null,
  validationLoading: false,

  stats: null,
  statsLoading: false,

  revokeLoading: false,
  revokeError: null,

  error: null,
};

const sharesReducer = (state = initialState, action) => {
  switch (action.type) {

    case SHARES_ACTION_TYPES.CREATE_SHARE_REQUEST:
      return {
        ...state,
        createShareLoading: true,
        createShareError: null,
      };
    case SHARES_ACTION_TYPES.CREATE_SHARE_SUCCESS:
      return {
        ...state,
        createShareLoading: false,
        currentShare: action.payload,

        myShares: [action.payload, ...state.myShares],
      };
    case SHARES_ACTION_TYPES.CREATE_SHARE_FAILURE:
      return {
        ...state,
        createShareLoading: false,
        createShareError: action.payload,
      };

    case SHARES_ACTION_TYPES.ACCESS_SHARE_REQUEST:
      return {
        ...state,
        sharedDataLoading: true,
        sharedDataError: null,
      };
    case SHARES_ACTION_TYPES.ACCESS_SHARE_SUCCESS:
      return {
        ...state,
        sharedDataLoading: false,
        sharedData: action.payload,
      };
    case SHARES_ACTION_TYPES.ACCESS_SHARE_FAILURE:
      return {
        ...state,
        sharedDataLoading: false,
        sharedDataError: action.payload,
      };

    case SHARES_ACTION_TYPES.VALIDATE_SHARE_REQUEST:
      return {
        ...state,
        validationLoading: true,
      };
    case SHARES_ACTION_TYPES.VALIDATE_SHARE_SUCCESS:
      return {
        ...state,
        validationLoading: false,
        validation: action.payload,
      };
    case SHARES_ACTION_TYPES.VALIDATE_SHARE_FAILURE:
      return {
        ...state,
        validationLoading: false,
        validation: { valid: false, invalidReason: action.payload },
      };

    case SHARES_ACTION_TYPES.REVOKE_SHARE_REQUEST:
      return {
        ...state,
        revokeLoading: true,
        revokeError: null,
      };
    case SHARES_ACTION_TYPES.REVOKE_SHARE_SUCCESS:
      return {
        ...state,
        revokeLoading: false,

        myShares: state.myShares.map((share) =>
          share.token === action.payload
            ? { ...share, isActive: false, status: "REVOKED" }
            : share,
        ),

        currentShare:
          state.currentShare?.token === action.payload
            ? null
            : state.currentShare,
      };
    case SHARES_ACTION_TYPES.REVOKE_SHARE_FAILURE:
      return {
        ...state,
        revokeLoading: false,
        revokeError: action.payload,
      };

    case SHARES_ACTION_TYPES.FETCH_MY_SHARES_REQUEST:
      return {
        ...state,
        mySharesLoading: true,
        mySharesError: null,
      };
    case SHARES_ACTION_TYPES.FETCH_MY_SHARES_SUCCESS:
      return {
        ...state,
        mySharesLoading: false,
        myShares: action.payload,
      };
    case SHARES_ACTION_TYPES.FETCH_MY_SHARES_FAILURE:
      return {
        ...state,
        mySharesLoading: false,
        mySharesError: action.payload,
      };

    case SHARES_ACTION_TYPES.FETCH_SHARE_STATS_REQUEST:
      return {
        ...state,
        statsLoading: true,
      };
    case SHARES_ACTION_TYPES.FETCH_SHARE_STATS_SUCCESS:
      return {
        ...state,
        statsLoading: false,
        stats: action.payload,
      };
    case SHARES_ACTION_TYPES.FETCH_SHARE_STATS_FAILURE:
      return {
        ...state,
        statsLoading: false,
      };

    case SHARES_ACTION_TYPES.REGENERATE_QR_REQUEST:
      return state;
    case SHARES_ACTION_TYPES.REGENERATE_QR_SUCCESS:
      return {
        ...state,

        currentShare:
          state.currentShare?.token === action.payload.token
            ? {
                ...state.currentShare,
                qrCodeDataUri: action.payload.qrCodeDataUri,
              }
            : state.currentShare,

        myShares: state.myShares.map((share) =>
          share.token === action.payload.token
            ? { ...share, qrCodeDataUri: action.payload.qrCodeDataUri }
            : share,
        ),
      };
    case SHARES_ACTION_TYPES.REGENERATE_QR_FAILURE:
      return {
        ...state,
        error: action.payload,
      };

    case SHARES_ACTION_TYPES.CLEAR_SHARE_ERROR:
      return {
        ...state,
        error: null,
        createShareError: null,
        sharedDataError: null,
        revokeError: null,
        mySharesError: null,
        paginatedDataError: null,
      };
    case SHARES_ACTION_TYPES.CLEAR_CURRENT_SHARE:
      return {
        ...state,
        currentShare: null,
        createShareError: null,
      };
    case SHARES_ACTION_TYPES.CLEAR_SHARED_DATA:
      return {
        ...state,
        sharedData: null,
        sharedDataError: null,
        validation: null,
      };

    case SHARES_ACTION_TYPES.SHARE_WITH_FRIEND_REQUEST:
      return {
        ...state,
        shareWithFriendLoading: true,
        shareWithFriendError: null,
      };
    case SHARES_ACTION_TYPES.SHARE_WITH_FRIEND_SUCCESS:
      return {
        ...state,
        shareWithFriendLoading: false,
      };
    case SHARES_ACTION_TYPES.SHARE_WITH_FRIEND_FAILURE:
      return {
        ...state,
        shareWithFriendLoading: false,
        shareWithFriendError: action.payload,
      };

    case SHARES_ACTION_TYPES.ACCESS_SHARE_PAGINATED_REQUEST:
      return {
        ...state,
        paginatedDataLoading: true,
        paginatedDataError: null,
      };
    case SHARES_ACTION_TYPES.ACCESS_SHARE_PAGINATED_SUCCESS: {
      const {
        token,
        resourceType,
        pagedItems,
        countsByType,
        search,
        ...metadata
      } = action.payload;
      const newItemsByType = { ...state.paginatedData.itemsByType };

      if (pagedItems) {
        newItemsByType[pagedItems.resourceType] = {
          items: pagedItems.items || [],
          page: pagedItems.page || 0,
          totalPages: pagedItems.totalPages || 0,
          totalItems: pagedItems.totalItems || 0,
          hasMore: pagedItems.hasMore || false,
        };
      }

      return {
        ...state,
        paginatedDataLoading: false,
        paginatedData: {
          ...state.paginatedData,
          ...metadata,
          token,
          countsByType: countsByType || state.paginatedData.countsByType,
          itemsByType: newItemsByType,
          currentSearch: search || "",
          activeResourceType:
            resourceType !== "ALL"
              ? resourceType
              : state.paginatedData.activeResourceType,
        },
      };
    }
    case SHARES_ACTION_TYPES.ACCESS_SHARE_PAGINATED_FAILURE:
      return {
        ...state,
        paginatedDataLoading: false,
        paginatedDataError: action.payload,
      };

    case SHARES_ACTION_TYPES.LOAD_MORE_SHARED_ITEMS_REQUEST:
      return {
        ...state,
        loadMoreLoading: true,
      };
    case SHARES_ACTION_TYPES.LOAD_MORE_SHARED_ITEMS_SUCCESS: {
      const { resourceType, pagedItems } = action.payload;
      if (!pagedItems) return { ...state, loadMoreLoading: false };

      const currentTypeData = state.paginatedData.itemsByType[resourceType] || {
        items: [],
      };

      return {
        ...state,
        loadMoreLoading: false,
        paginatedData: {
          ...state.paginatedData,
          itemsByType: {
            ...state.paginatedData.itemsByType,
            [resourceType]: {
              items: [...currentTypeData.items, ...(pagedItems.items || [])],
              page: pagedItems.page || 0,
              totalPages: pagedItems.totalPages || 0,
              totalItems: pagedItems.totalItems || 0,
              hasMore: pagedItems.hasMore || false,
            },
          },
        },
      };
    }
    case SHARES_ACTION_TYPES.LOAD_MORE_SHARED_ITEMS_FAILURE:
      return {
        ...state,
        loadMoreLoading: false,
        paginatedDataError: action.payload,
      };

    case SHARES_ACTION_TYPES.SET_ACTIVE_RESOURCE_TAB:
      return {
        ...state,
        paginatedData: {
          ...state.paginatedData,
          activeResourceType: action.payload,
        },
      };

    case SHARES_ACTION_TYPES.FETCH_ADDED_ITEMS_REQUEST:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: true,
          error: null,
        },
      };
    case SHARES_ACTION_TYPES.FETCH_ADDED_ITEMS_SUCCESS: {
      const { token, addedExternalRefs } = action.payload;
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          byToken: {
            ...state.addedItems.byToken,
            [token]: new Set(addedExternalRefs || []),
          },
        },
      };
    }
    case SHARES_ACTION_TYPES.FETCH_ADDED_ITEMS_FAILURE:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          error: action.payload,
        },
      };

    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEM_REQUEST:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: true,
        },
      };
    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEM_SUCCESS: {
      const { token, externalRef, alreadyAdded } = action.payload;
      const currentSet = state.addedItems.byToken[token] || new Set();
      const newSet = new Set(currentSet);
      newSet.add(externalRef);

      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          byToken: {
            ...state.addedItems.byToken,
            [token]: newSet,
          },
        },
      };
    }
    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEM_FAILURE:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          error: action.payload,
        },
      };

    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEMS_BULK_REQUEST:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: true,
        },
      };
    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEMS_BULK_SUCCESS: {
      const { token, items } = action.payload;
      const currentSet = state.addedItems.byToken[token] || new Set();
      const newSet = new Set(currentSet);
      items.forEach((ref) => newSet.add(ref));

      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          byToken: {
            ...state.addedItems.byToken,
            [token]: newSet,
          },
        },
      };
    }
    case SHARES_ACTION_TYPES.TRACK_ADDED_ITEMS_BULK_FAILURE:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          error: action.payload,
        },
      };

    case SHARES_ACTION_TYPES.UNTRACK_ITEM_REQUEST:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: true,
        },
      };
    case SHARES_ACTION_TYPES.UNTRACK_ITEM_SUCCESS: {
      const { token, externalRef } = action.payload;
      const currentSet = state.addedItems.byToken[token] || new Set();
      const newSet = new Set(currentSet);
      newSet.delete(externalRef);

      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          byToken: {
            ...state.addedItems.byToken,
            [token]: newSet,
          },
        },
      };
    }
    case SHARES_ACTION_TYPES.UNTRACK_ITEM_FAILURE:
      return {
        ...state,
        addedItems: {
          ...state.addedItems,
          loading: false,
          error: action.payload,
        },
      };

    case SHARES_ACTION_TYPES.FETCH_PUBLIC_SHARES_REQUEST:
      return {
        ...state,
        publicSharesLoading: true,
        publicSharesError: null,
      };
    case SHARES_ACTION_TYPES.FETCH_PUBLIC_SHARES_SUCCESS: {
      const shares =
        action.payload.shares || action.payload.content || action.payload || [];
      return {
        ...state,
        publicSharesLoading: false,
        publicShares: Array.isArray(shares) ? shares : [],
        publicSharesStats: action.payload.stats || null,
      };
    }
    case SHARES_ACTION_TYPES.FETCH_PUBLIC_SHARES_FAILURE:
      return {
        ...state,
        publicSharesLoading: false,
        publicSharesError: action.payload,
      };

    case SHARES_ACTION_TYPES.FETCH_SHARED_WITH_ME_REQUEST:
      return {
        ...state,
        sharedWithMeLoading: true,
        sharedWithMeError: null,
      };
    case SHARES_ACTION_TYPES.FETCH_SHARED_WITH_ME_SUCCESS: {
      const shares =
        action.payload.shares || action.payload.content || action.payload || [];
      return {
        ...state,
        sharedWithMeLoading: false,
        sharedWithMe: Array.isArray(shares) ? shares : [],
        sharedWithMeStats: action.payload.stats || null,
      };
    }
    case SHARES_ACTION_TYPES.FETCH_SHARED_WITH_ME_FAILURE:
      return {
        ...state,
        sharedWithMeLoading: false,
        sharedWithMeError: action.payload,
      };

    case SHARES_ACTION_TYPES.FETCH_FRIEND_SHARED_WITH_ME_REQUEST:
      return {
        ...state,
        friendSharedWithMeLoading: true,
        friendSharedWithMeError: null,
      };
    case SHARES_ACTION_TYPES.FETCH_FRIEND_SHARED_WITH_ME_SUCCESS: {
      const shares = action.payload.shares || action.payload || [];
      return {
        ...state,
        friendSharedWithMeLoading: false,
        friendSharedWithMe: Array.isArray(shares) ? shares : [],
      };
    }
    case SHARES_ACTION_TYPES.FETCH_FRIEND_SHARED_WITH_ME_FAILURE:
      return {
        ...state,
        friendSharedWithMeLoading: false,
        friendSharedWithMeError: action.payload,
      };

    case SHARES_ACTION_TYPES.TOGGLE_SAVE_SHARE_REQUEST:
      return {
        ...state,
        toggleSaveLoading: true,
      };
    case SHARES_ACTION_TYPES.TOGGLE_SAVE_SHARE_SUCCESS: {
      const { token, isSaved } = action.payload;
      return {
        ...state,
        toggleSaveLoading: false,

        sharedWithMe: state.sharedWithMe.map((share) =>
          share.token === token ? { ...share, isSaved } : share,
        ),
      };
    }
    case SHARES_ACTION_TYPES.TOGGLE_SAVE_SHARE_FAILURE:
      return {
        ...state,
        toggleSaveLoading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};

export default sharesReducer;
