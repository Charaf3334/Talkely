
const page = () => {
    const lastUpdated = 'February 16, 2026' 
    return (
        <div className="flex flex-col items-center justify-center text-center min-h-screen pt-16 px-4">
            <article className="w-full max-w-4xl flex flex-col items-center gap-6 mt-10 mb-10">
                <div className="flex flex-col gap-4 w-full">
                    <h1 className="text-gray-300 text-3xl md:text-4xl">Privacy Policy:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left text-base md:text-xl">
                            <span className="text-[#f1f7ed] font-bold">• Last updated: {lastUpdated}</span> <br />
                            This Privacy Policy explains how Talkely collects, uses, and protects Your information when You use the Service. <br />
                            We only collect the information necessary to provide and improve Talkely. By using the Service, You agree to the collection and use of information in accordance with this Privacy Policy. <br />
                            We are committed to keeping Your information secure and respecting Your privacy.
                        </p>
                    </div>
                </div>
                <div className="flex flex-col gap-4 w-full">
                    <h1 className="text-gray-300 text-3xl md:text-4xl">Types of Data Collected:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left text-base md:text-xl">
                            <span className="text-[#f1f7ed] font-bold">• Personal Data:</span> <br />
                            While using Talkely, We may ask You to provide certain personally identifiable information that can be used to create and manage Your account. This may include, but is not limited to: <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Email address <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Username or display name <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Profile information You choose to provide <br />
                            Your password is never stored in plaint text. All passwords are securely hashed before being stored in Our database.
                        </p>
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left text-base md:text-xl">
                            <span className="text-[#f1f7ed] font-bold">• Messages and Communication Data:</span> <br />
                            Talkely is a messaging platform, and We store Your messages in order to provide the Service. Your messages are encrypted before being stored in the database to protect Your privacy and ensure their security. <br />
                            We do not read your private messages at all.
                        </p>
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left text-base md:text-xl">
                            <span className="text-[#f1f7ed] font-bold">• Information from Third-Party Services:</span> <br />
                            If You choose to sign in using a third-party service such as Google, We may receive basic account information such as Your email address, name and profile picture. <br />
                            We only use this information to create and manage Your Talkely account.
                        </p>
                    </div>
                </div>
                <div className="flex flex-col gap-4 w-full">
                    <h1 className="text-gray-300 text-3xl md:text-4xl">How we Use Your Data:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left text-base md:text-xl">
                            We use Your data to: <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Provide and maintain the Talkely Service. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Secure Your account and protect against unauthorized access. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Store and deliver Your messages. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Improve performance and user experience. <br />
                        </p>
                    </div>
                </div>
            </article>
        </div>
    )
}

export default page