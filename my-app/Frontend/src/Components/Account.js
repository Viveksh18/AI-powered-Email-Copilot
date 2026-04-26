import React from "react";
import "../Styles/Account.css";

const Account = () => {
  const userName = "Vivek Sharma";
  const userEmail = "viveksharma50011@gmail.com";
  const firstLetter = userName.charAt(0).toUpperCase();

  return (
    <div className="account-page">
      <div className="heading1">My Accounts</div>
      <div className="account-header">
        <div className="avatar">{firstLetter}</div>

        <div className="user-info">
          <h3>{userName}</h3>
          <p>{userEmail}</p>
        </div>
      </div>

      <button className="account-btn">Add Another Account</button>
    </div>
  );
};

export default Account;