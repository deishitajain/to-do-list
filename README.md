# MyDay

A to-do list you type into like a sentence.

> maths assignment !high #college fri

becomes a high priority College task due on Friday. Tasks sort themselves into Late, Today, Next 7 days, Later and Any time.

**[Open MyDay](https://to-do-list-alpha-drab-68.vercel.app)**

| Type | Meaning |
| --- | --- |
| `today`, `tomorrow`, `fri` at the end | Due that day |
| `20 aug` or `aug 20` | Due on that date, next year if it has passed |
| `#college` | Category. The first few letters are enough |
| `!high`, `!low` | Priority |

Tap a task to edit it, add notes or delete it. Tasks are saved in your browser and go nowhere else.

## Run it

Open `index.html` in a browser. To run the tests for the sentence parser, with Node 20 or newer:

```sh
node --test
```

`parse.js` reads the sentence, `script.js` does the page and saving.
