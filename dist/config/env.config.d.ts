declare const _default: () => {
    nodeEnv: string;
    port: number;
    frontendUrl: string;
    database: {
        driver: string;
        path: string;
        host: string;
        port: number;
        user: string;
        password: string;
        name: string;
        ssl: boolean;
    };
    jwt: {
        secret: string;
        expiresIn: string;
        refreshSecret: string;
        refreshExpiresIn: string;
    };
    redis: {
        host: string;
        port: number;
        password: string;
    };
    email: {
        from: string;
        sendgridKey: string;
        smtpHost: string;
        smtpPort: number;
    };
    oauth: {
        github: {
            clientId: string;
            clientSecret: string;
        };
        linkedin: {
            clientId: string;
            clientSecret: string;
        };
    };
    llm: {
        provider: string;
        openaiKey: string;
        anthropicKey: string;
    };
};
export default _default;
