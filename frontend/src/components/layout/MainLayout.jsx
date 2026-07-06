import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import Footer from "../common/Footer";
import GlobalLoading from "../common/GlobalLoading";
import Topbar from "../common/Topbar";
import AuthModal from "../common/AuthModal";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { toast } from "react-toastify";
import userApi from "../../api/modules/user.api";
import favoriteApi from "../../api/modules/favorite.api";
import watchApi from "../../api/modules/watch.api";
import watchlistApi from "../../api/modules/watchlist.api";
import { setListFavorites, setUser, setListWatched, setListWatchlist } from "../../redux/features/userSlice";

const MainLayout = () => {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    const authUser = async () => {
      const { response, err } = await userApi.getInfo();

      if (response) dispatch(setUser(response));
      if (err) dispatch(setUser(null));
    };

    authUser();
  }, [dispatch]);

  useEffect(() => {
    const getFavorites = async () => {
      const { response, err } = await favoriteApi.getList();

      if (response) dispatch(setListFavorites(response));
      if (err) toast.error(err.message);
    };

    const getWatched = async () => {
      const { response, err } = await watchApi.getList();
      if (response) dispatch(setListWatched(response));
    };

    const getWatchlist = async () => {
      const { response, err } = await watchlistApi.getList();
      if (response) dispatch(setListWatchlist(response));
    };

    if (user) {
      getFavorites();
      getWatched();
      getWatchlist();
    }
    if (!user) {
      dispatch(setListFavorites([]));
      dispatch(setListWatched([]));
      dispatch(setListWatchlist([]));
    }
  }, [user, dispatch]);

  return (
    <>

      <GlobalLoading />


      {/* login modal */}
      <AuthModal />
      {/* login modal */}

      <Box display="flex" minHeight="100vh">
        {/* header */}
        <Topbar />
        {/* header */}

        {/* main */}
        <Box
          component="main"
          flexGrow={1}
          overflow="hidden"
          minHeight="100vh"
        >
          <Outlet />
        </Box>
        {/* main */}
      </Box>

      {/* footer */}
      <Footer />
      {/* footer */}
    </>
  );
};

export default MainLayout;