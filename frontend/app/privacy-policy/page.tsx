'use client'

import { motion } from "motion/react"
import type { Variants } from "motion/react"

const Page = () => {
    const lastUpdated = 'April 7, 2026'
    const container: Variants = {
        hidden: {opacity: 0},
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.14,
                delayChildren: 0.15
            }
        }
    }
    const item: Variants = {
        hidden: {opacity: 0, y: 28, scale: 0.98},
        show: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1]
            }
        }
    }

    return (
        <motion.div className="flex flex-col items-center justify-center text-center min-h-screen pt-16 px-4" initial='hidden' animate='show' variants={container}>
            <article className="w-full max-w-4xl flex flex-col items-center gap-6 mt-10 mb-10">
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Privacy Policy:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Last updated: {lastUpdated}</span> <br />
                            This Privacy Policy outlines how Talkely collects, utilizes, and safeguards your information when you interact with our Service. We prioritize your privacy by only collecting data essential for providing and enhancing your experience. <br />
                            By using Talkely, you consent to the collection and use of information as detailed in this policy. We are deeply committed to maintaining the security of your data and respecting your digital privacy.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Types of Data Collected:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden flex flex-col gap-6">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Personal Data:</span> <br />
                            While using Talkely, we may request certain personally identifiable information to facilitate account creation and management. This may include, but is not limited to: <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Email address <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Username or display name <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Profile information you voluntarily provide <br />
                            To ensure maximum security, your password is never stored in plain text. All passwords are securely hashed before being saved in our database.
                        </p>
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Messages and Communication Data:</span> <br />
                            As a messaging platform, Talkely stores your messages to ensure seamless service delivery. To protect your privacy and ensure data integrity, all messages are encrypted before being stored in our database. <br />
                            We maintain a strict policy against monitoring your private communications; we do not read your messages.
                        </p>
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Information from Third-Party Services:</span> <br />
                            If you choose to authenticate using a third-party service, such as Google, we may receive basic account details including your email address, name, and profile picture. <br />
                            This data is used exclusively to establish and manage your Talkely account.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">How we Use Your Data:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            We utilize your information to: <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Operate, maintain, and provide the core Talkely Service. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Secure your account and proactively defend against unauthorized access. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Reliably store and deliver your messages. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Optimize platform performance and enhance the overall user experience.
                        </p>
                    </div>
                </motion.div>
            </article>
        </motion.div>
    )
}

export default Page