# APIs

Auth APIs : (all post requests)
/api/v1/auth/login
/api/v1/auth/register
/api/v1/auth/generate-otp   ==> for email verification
/api/v1/auth/verify-otp   ==> for the email verification
/api/v1/auth/logout

User APIs:
/api/v1/user/me ---> get
/api/v1/user/profile ---> patch
/api/v1/user/check-username ---> get
/api/v1/user/search ---> get
/api/v1/user/change-password ---> patch
/api/v1/user/profile-picture --->
/api/v1/user/:username  ---> get
/api/v1/user/account ---> delete

Chat APIs:
/api/v1/chat/ ---> post
/api/v1/chat/  ---> get
/api/v1/chat/:chatId ---> get
/api/v1/chat/:chatId ---> delete

Message APIs:
/api/v1/message/ ---> post
/api/v1/message/:chatId ---> get
/api/v1/message/:messageId ---> patch
/api/v1/message/:messageId ---> delete
