import React from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./Redux/store";
import NotificationsPanelRedux from "./components/common/NotificationsPanelRedux";

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <div className="app">

          <header className="app-header">
            <div className="header-left">
              <h1>Expense Tracker</h1>
            </div>

            <div className="header-right">

              <ProfileMenu />

              <NotificationsPanelRedux />
            </div>
          </header>

          <main className="app-main"></main>
        </div>
      </BrowserRouter>
    </Provider>
  );
}

export default App;

import React from "react";
import NotificationsPanelRedux from "./NotificationsPanelRedux";

export const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Logo />
      </div>

      <div className="navbar-menu">
        <NavLinks />
      </div>

      <div className="navbar-end">

        <UserProfileDropdown />

        <NotificationsPanelRedux />
      </div>
    </nav>
  );
};

import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

export const NotificationToastProvider = () => {
  const { notifications } = useSelector((state) => state.notifications);

  useEffect(() => {

    const latestUnread = notifications.find((n) => !n.isRead);

    if (latestUnread) {
      toast.info(
        <div>
          <strong>{latestUnread.title}</strong>
          <p>{latestUnread.message}</p>
        </div>,
        {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
        }
      );
    }
  }, [notifications]);

  return null;
};

import { useDispatch } from "react-redux";
import {
  fetchNotifications,
  fetchUnreadCount,
} from "./Redux/Notifications/notification.action";

const MyComponent = () => {
  const dispatch = useDispatch();

  const refreshNotifications = () => {
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());
  };

  return <button onClick={refreshNotifications}>Refresh Notifications</button>;
};

import { useSelector } from "react-redux";

const FriendRequestNotifications = () => {
  const allNotifications = useSelector(
    (state) => state.notifications.notifications
  );

  const friendRequests = allNotifications.filter(
    (n) =>
      n.type === "FRIEND_REQUEST_RECEIVED" ||
      n.type === "FRIEND_REQUEST_ACCEPTED" ||
      n.type === "FRIEND_REQUEST_REJECTED"
  );

  return (
    <div>
      <h3>Friend Request Notifications</h3>
      {friendRequests.map((notification) => (
        <div key={notification.id}>
          <p>{notification.message}</p>
        </div>
      ))}
    </div>
  );
};

import { useDispatch } from "react-redux";
import { markNotificationAsRead } from "./Redux/Notifications/notification.action";
import { useNavigate } from "react-router-dom";

const CustomNotificationHandler = ({ notification }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleClick = async () => {

    if (!notification.isRead) {
      await dispatch(markNotificationAsRead(notification.id));
    }

    const metadata = JSON.parse(notification.metadata);

    switch (notification.type) {
      case "FRIEND_REQUEST_RECEIVED":

        navigate(`/friends/requests/${metadata.friendshipId}`);
        break;

      case "EXPENSE_ADDED":

        navigate(`/expenses/${metadata.expenseId}`);
        break;

      case "BUDGET_EXCEEDED":

        navigate(`/budgets/${metadata.budgetId}`, {
          state: { showAlert: true },
        });
        break;

      default:

        break;
    }
  };

  return (
    <div onClick={handleClick} className="notification-item">
      <h4>{notification.title}</h4>
      <p>{notification.message}</p>
    </div>
  );
};
