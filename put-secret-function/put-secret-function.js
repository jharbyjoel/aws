const { SecretsManagerClient, GetSecretValueCommand, PutSecretValue$, PutSecretValueCommand } = require("@aws-sdk/client-secrets-manager")

const MainHandler = async () => {
    const client = new SecretsManagerClient({region: "us-east-1"});
    const secret_name = "classic/db-connection-strings";
    let newValue = { RoyalNeighborOfAmerica: "Long Text" }
    try {
        console.log("Attempting to retrieve secrets list...")
        const secret = await GetNewSecret(secret_name, client);
        if (secret !== null && secret !== undefined) {
            console.log("Secrets were retrieved successfully. Starting call to make add new connection string...");
            await PutNewSecret(secret, client, newValue, secret_name);
            console.log("Successfully appended new secret to the list.")
            return {
                statusCode: 200,
                body: "Successfully appended new secret to the list." 
            };
        }
    } catch (error) {
        const parsed = JSON.parse(error.message);
        console.log("Error Mainhandler:", parsed);
        return {
            statusCode: parsed.statusCode,
            body: {
                message: "API failed with an Exception of: " + parsed.message,
            }
        };
    }
};

const GetNewSecret = async (secret_name, client) => {
    try {
        const response = await client.send(
            new GetSecretValueCommand({
                SecretId: secret_name,
                VersionStage: "AWSCURRENT",
            })
        );
        return response.SecretString;
    } catch (error) {
        console.log("GetNewSecret Function Error:", error);
        throw new Error(JSON.stringify({
            statusCode: 400,
            message: error.name,
            }
        ))
    }
};

const PutNewSecret = async (secret, client, newValue, secret_name) => {
    try {
        const existingSecrets = JSON.parse(secret);
        console.log("Appending new connection string to the existing list.");
        const updatedSecrets = {
            ...existingSecrets,
            ...newValue
        };
        await client.send(new PutSecretValueCommand({
            SecretId: secret_name,
            SecretString: JSON.stringify(updatedSecrets)
        }))
        return updatedSecrets;
    } catch (error) {
        console.log("PutNewSecret Function Error:", error);
        throw new Error(JSON.stringify({
            statusCode: 400,
            message: error.name,
            }
        ))
    }
}

MainHandler().then((response) => {
    console.log(response);
}).catch((error) => {
    console.error(error);
});