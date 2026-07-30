# user

## user routes

GET    /api/user/me
PATCH  /api/user/profile

GET    /api/user/check-username
GET    /api/user/search

PATCH  /api/user/change-password

PATCH  /api/user/profile-picture

DELETE /api/user/account

GET    /api/user/:username

## user controller

getMe()
updateProfile()
checkUsernameAvailability()
searchUsers()
changePassword()
updateProfilePicture()
deleteAccount()
getUserProfile()

## user validator

validateUpdateProfile
validateUsernameAvailability
validateSearchUsers
validateChangePassword
validateProfilePicture
validateDeleteAccount
validateUsernameParam

## user service

user.service.js
│
├── getMeService(userId)
├── updateProfileService(userId, data)
├── changePasswordService(userId, oldPassword, newPassword)
├── deleteAccountService(userId, password)
├── checkUsernameAvailabilityService(username)
├── searchUsersService(query, currentUserId)
├── getUserProfileService(username)
└── updateProfilePictureService(userId, file)

## request

GET    /me                    -> req.user._id
PATCH  /profile              -> req.user._id + req.body
PATCH  /change-password      -> req.user._id + req.body
DELETE /account              -> req.user._id + req.body

GET    /:username            -> req.params.username
GET    /search?q=ram         -> req.query.q
