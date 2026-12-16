using Qdrant.Client;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.FacetAsync(
		    "{collection_name}",
		    key: "size",
		    exact: true
		);
	}
}
