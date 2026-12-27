using Data;
using Services;

var app = WebApplication.CreateBuilder(args).Build();
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapPost("/api/battle", (Match match) =>
{
    if (match.Left is not { Valid: true } || match.Right is not { Valid: true })
        return Results.BadRequest("Invalid fighter.");

    var turns = new List<Turn>();
    new Engine().Battle(match.Left.Create(), match.Right.Create(), turns.Add);
    return Results.Ok(turns);
});

app.Run();

record Match(Fighter? Left, Fighter? Right);
record Fighter(string Kind, int Health, int Attack, int Defense)
{
    public bool Valid => Kind is "Warrior" or "Dragon" or "Mage"
        && Health is >= 1 and <= 500 && Attack is >= 1 and <= 100 && Defense is >= 0 and <= 100;

    public Character Create() => Kind switch
    {
        "Warrior" => new Warrior("Arthur", Health, Attack, Defense),
        "Dragon" => new Dragon("Frostfang", Health, Attack, Defense),
        "Mage" => new Mage("Lyra", Health, Attack, Defense),
        _ => throw new ArgumentException(nameof(Kind))
    };
}
