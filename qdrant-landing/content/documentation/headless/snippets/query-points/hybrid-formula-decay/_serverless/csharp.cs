using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		    collectionName: "{collection_name}",
		    prefetch:
		    [
		        new PrefetchQuery {
		            Prefetch = {
		                new PrefetchQuery {
		                    Query = new Query { Text = new TextQuery { Query = "time travel" } },
		                    Using = "title",
		                    Limit = 100
		                },
		                new PrefetchQuery {
		                    Query = new float[] { 0.01f, 0.45f, 0.67f },
		                    Using = "dense",
		                    Limit = 100
		                },
		            },
		            Query = new Rrf(),
		            Limit = 100
		        },
		    ],
		    query: new Formula
		    {
		        Expression = new SumExpression
		        {
		            Sum =
		            {
		                "$score", // the fused score from the RRF prefetch
		                new MultExpression
		                {
		                    Mult =
		                    {
		                        0.1f, // caps decay contribution
		                        Expression.FromExpDecay(
		                            new()
		                            {
		                                X = Expression.FromDateTimeKey("published_at"),
		                                Target = Expression.FromDateTime("YYYY-MM-DDT00:00:00Z"),
		                                Scale = 86400 * 180, // 180 days in seconds
		                                Midpoint = 0.5f
		                            }
		                        )
		                    }
		                }
		            }
		        }
		    },
		    limit: 10
		);
	}
}
