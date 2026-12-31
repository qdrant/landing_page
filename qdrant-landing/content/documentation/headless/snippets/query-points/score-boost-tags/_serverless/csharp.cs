using Qdrant.Client;
using Qdrant.Client.Grpc;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		    collectionName: "{collection_name}",
		    prefetch:
		    [
		        new PrefetchQuery { Query = new float[] { 0.1f, 0.45f, 0.67f }, Limit = 50 },
		    ],
		    query: new Formula
		    {
		        Expression = new SumExpression
		        {
		            Sum =
		            {
		                "$score",
		                new MultExpression
		                {
		                    Mult = { 0.5f, Match("tag", ["h1", "h2", "h3", "h4"]) },
		                },
		                new MultExpression { Mult = { 0.25f, Match("tag", ["p", "li"]) } },
		            },
		        },
		    }
		);
	}
}
