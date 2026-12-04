import React from "react";
export function Post({post,linked=false}) {
  return <article><h2>{linked?<a href={"?task=journal&id="+encodeURIComponent(post.id)}>{post.title}</a>:post.title}</h2>
    <time dateTime={post.date}>{new Date(post.date).toLocaleString("ru-RU")}</time><p className="post-text">{post.body}</p></article>;
}
export default function List({posts,remove,linked}) {
  return posts.length ? posts.map(post=><section key={post.id}><Post post={post} linked={linked}/><button onClick={()=>remove(post.id)}>Удалить</button></section>) : <p>Публикаций пока нет.</p>;
}
