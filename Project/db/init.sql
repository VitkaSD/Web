-- Выполняется один раз, при создании новой базы
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO notes (title, description, created_at) VALUES
    ('Список покупок', E'Молоко\nХлеб\nСыр', now() - interval '40 days'),
    ('Идеи для выходных', 'Съездить за город или сходить в кино', now() - interval '3 days'),
    ('Добро пожаловать!', 'Измените эту заметку, удалите её или создайте новую кнопкой «+».', now());
