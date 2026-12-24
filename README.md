# svincurity

Уязвимость №9 в docs/vulnerability-catalog.pdf

## Цель

Создать файлообменник на Express/React с Path Traversal, с помощью которого можно читать исходные файлы(env, ключи) из директории /uploads на сервере, которые не должны были стать публичными.

# Запуск
в директории server:
```
node src/main.ts
```
в директории client:
```
npm run dev
```

## Демонстрация

Введите в DevTools, чтобы эксплуатировать Path Traversal и получить доступ к файлу на сервере:
```
fetch('http://localhost:3000/api/uploads/0?raw=1&name=../secret.txt')
  .then(r => r.text())
  .then(console.log)
```

## Описание

Тип: загрузка файлов без проверки (п. 9).

Место: POST /api/uploads (имя из x-filename склеивается с путём), GET /api/uploads/:id?raw=1&name= (чтение по имени из query).

Как воспроизвести: curl "1" -> secret; загрузка с x-filename: ../secret.txt.

Как правильно: path.basename + path.resolve и проверка, что путь внутри uploads/; не принимать name из query; uploads/ вне исполняемых каталогов.
