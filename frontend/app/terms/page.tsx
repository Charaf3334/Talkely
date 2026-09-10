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
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Terms and Conditions:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Last updated: {lastUpdated}</span> <br />
                            These Terms and Conditions ("Terms") govern your access to and use of Talkely (the "Service"). By creating an account, clicking "I confirm," or otherwise using the Service, you agree to be bound by these Terms. <br />
                            If you do not agree to these Terms, you may not access or use Talkely.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Eligibility and Accounts:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden flex flex-col gap-6">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Eligibility:</span> <br />
                            You must be at least 13 years old (or the minimum age required in your country) to use Talkely. By using the Service, you represent that you meet this requirement. <br />
                        </p>
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Account Responsibility:</span> <br />
                            You are responsible for maintaining the confidentiality of your login credentials and for all activity that occurs under your account. Notify us immediately if you suspect unauthorized access. <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Provide accurate and current information when creating your account <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Do not share your password with others <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Do not create an account on behalf of someone else without permission
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Acceptable Use:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            You agree not to use Talkely to: <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Harass, threaten, or abuse other users <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Send spam, malware, or unsolicited bulk messages <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Impersonate any person or entity <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Violate any applicable law or regulation <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Attempt to gain unauthorized access to the Service or other users' accounts <br />
                            &nbsp;&nbsp;&nbsp;&nbsp;- Interfere with or disrupt the integrity or performance of the Service <br />
                            We reserve the right to suspend or terminate accounts that violate these guidelines, at our discretion.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Content and Messages:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            <span className="text-[#f1f7ed] font-bold">• Ownership:</span> <br />
                            You retain ownership of any content you send through Talkely. By using the Service, you grant us a limited license to store, transmit, and process your messages solely to operate and deliver the Service, as described in our Privacy Policy. <br />
                            <span className="text-[#f1f7ed] font-bold">• Your Responsibility:</span> <br />
                            You are solely responsible for the content of your messages and your interactions with other users.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Termination:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            We may suspend or terminate your access to Talkely at any time, with or without notice, if you violate these Terms or engage in conduct we deem harmful to the Service or other users. <br />
                            You may stop using the Service and delete your account at any time.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Disclaimers and Limitation of Liability:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            Talkely is provided "as is" and "as available," without warranties of any kind, express or implied. We do not guarantee that the Service will be uninterrupted, secure, or error-free. <br />
                            To the fullest extent permitted by law, Talkely and its team are not liable for any indirect, incidental, or consequential damages arising from your use of the Service.
                        </p>
                    </div>
                </motion.div>
                <motion.div className="flex flex-col gap-4 w-full" variants={item}>
                    <h1 className="text-gray-300 text-2xl md:text-4xl text-left w-full">Changes to These Terms:</h1>
                    <div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
                        <p className="text-[#f1f7ed]/80 leading-7 md:leading-8 text-left md:text-xl text-sm">
                            We may update these Terms from time to time. If we make material changes, we will notify you through the Service or by other reasonable means. Continued use of Talkely after changes take effect constitutes acceptance of the revised Terms.
                        </p>
                    </div>
                </motion.div>
            </article>
        </motion.div>
    )
}

export default Page