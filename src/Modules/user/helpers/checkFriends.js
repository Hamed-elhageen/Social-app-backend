export const areFriends=(sendUser,friend)=>{
    //take care                     friends in database will be array of object ids
    console.log(sendUser.friends,friend.friends)
    if(sendUser.friends.map(String).includes(friend._id.toString())  || 
    friend.friends.map(String).includes(sendUser._id.toString())){
        return true
    }
    return false
}


export const existInFriendsRequests=(sendUser,friend)=>{
    //take care                     friendsRequests in database will be array of object ids
    if(sendUser.friendsRequests.map(String).includes(friend._id.toString())  || 
    friend.friendsRequests.map(String).includes(sendUser._id.toString())){
        return true
    }
    return false
}