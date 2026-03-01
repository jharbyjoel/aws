const {SSMClient, GetParameterCommand } = require("@aws-sdk/client-ssm");

const MainHandler = async () => {
	console.log("Calling Function to retrieve the secret.");
	const secretName = process.env.SECRET_NAME;
	const secret = await GetParamStoreSecret(secretName);
	console.log(secret);
};

const GetParamStoreSecret = async (secretName) => {
	const client = new SSMClient({ region: "us-east-1" });
	console.log("GetParamStoreSecretFunction: Making API call to AWS to retrieve specified secret.")
	const response = await client.send(
		new GetParameterCommand({
			Name: `${secretName}`,
			WithDecryption: true
		})
	)
	return response.Parameter.Value;
}

MainHandler();

