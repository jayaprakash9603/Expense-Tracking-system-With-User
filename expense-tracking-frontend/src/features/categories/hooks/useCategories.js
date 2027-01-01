import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../../../Redux/Category/categoryActions";
import { deduplicateCategories } from "../../../utils/domain/categoryUtils";

const useCategories = (friendId = "", autofetch = true) => {
  const dispatch = useDispatch();

  const {
    categories: rawCategories = [],
    loading = false,
    error = null,
  } = useSelector((state) => state.categories || {});

  useEffect(() => {
    if (autofetch) {
      dispatch(fetchCategories(friendId || ""));
    }
  }, [dispatch, friendId, autofetch]);

  const uniqueCategories = useMemo(() => {
    return deduplicateCategories(rawCategories);
  }, [rawCategories]);

  const refetch = () => {
    dispatch(fetchCategories(friendId || ""));
  };

  return {
    categories: rawCategories,
    uniqueCategories,
    loading,
    error,
    refetch,
  };
};

export default useCategories;
