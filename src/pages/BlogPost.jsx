import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, Clock, ArrowLeft, Share2, Loader2, Heart, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import moment from "moment";

export default function BlogPost() {
  const [post, setPost] = useState(null);
  const [slug, setSlug] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['blogPosts'],
    queryFn: () => base44.entities.BlogPost.list('-created_date'),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: () => base44.entities.Tag.list(),
  });

  const updateViewsMutation = useMutation({
    mutationFn: ({ id, views }) => base44.entities.BlogPost.update(id, { views: views + 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const postSlug = urlParams.get('slug');
    setSlug(postSlug);
  }, []);

  useEffect(() => {
    if (slug && posts.length > 0) {
      const foundPost = posts.find(p => p.slug === slug || p.id === slug);
      if (foundPost) {
        setPost(foundPost);
        // Increment views
        updateViewsMutation.mutate({ id: foundPost.id, views: foundPost.views || 0 });
        
        // Find related posts
        const related = posts
          .filter(p => 
            p.id !== foundPost.id && 
            p.status === 'published' &&
            (p.category_id === foundPost.category_id || 
             (p.tags && foundPost.tags && p.tags.some(tag => foundPost.tags.includes(tag))))
          )
          .slice(0, 3);
        setRelatedPosts(related);
      }
    }
  }, [slug, posts]);

  const getCategoryData = (categoryId) => {
    return categories.find(c => c.id === categoryId);
  };

  const getTagsData = (tagIds) => {
    if (!tagIds || !Array.isArray(tagIds)) return [];
    return tagIds.map(tagId => tags.find(t => t.id === tagId)).filter(Boolean);
  };

  const calculateReadTime = (content) => {
    const wordsPerMinute = 200;
    const words = content?.replace(/<[^>]*>/g, '').split(/\s+/).length || 0;
    return Math.ceil(words / wordsPerMinute);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Enlace copiado al portapapeles');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Artículo no encontrado</h2>
            <p className="text-gray-600 mb-6">
              El artículo que buscas no existe o ha sido eliminado.
            </p>
            <Button
              onClick={() => window.location.href = createPageUrl('Blog')}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Blog
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const category = getCategoryData(post.category_id);
  const postTags = getTagsData(post.tags);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {/* Hero Image */}
      <div className="relative h-96 bg-gradient-to-r from-[#15B46A] to-[#0F9456]">
        {post.featured_image ? (
          <>
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20 text-9xl">
            📝
          </div>
        )}
        
        {/* Back Button */}
        <div className="absolute top-8 left-8">
          <Button
            onClick={() => window.location.href = createPageUrl('Blog')}
            variant="secondary"
            className="bg-white/90 backdrop-blur-sm hover:bg-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Blog
          </Button>
        </div>

        {/* Share Button */}
        <div className="absolute top-8 right-8">
          <Button
            onClick={handleShare}
            variant="secondary"
            className="bg-white/90 backdrop-blur-sm hover:bg-white"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Compartir
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="border-0 shadow-2xl overflow-hidden">
            <CardContent className="p-8 md:p-12">
              {/* Category */}
              {category && (
                <Badge 
                  className="mb-4 text-white"
                  style={{ backgroundColor: category.color }}
                >
                  {category.icon} {category.name}
                </Badge>
              )}

              {/* Title */}
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                {post.title}
              </h1>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-6 pb-6 border-b">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <span>{post.author_email || 'Admin'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <span>{moment(post.created_date).format('DD MMMM YYYY')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{calculateReadTime(post.content)} min de lectura</span>
                </div>
              </div>

              {/* Tags */}
              {postTags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8">
                  {postTags.map(tag => (
                    <Badge 
                      key={tag.id}
                      className="text-white"
                      style={{ backgroundColor: tag.color }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Content */}
              <div 
                className="prose prose-lg max-w-none mb-8"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Engagement */}
              <div className="flex items-center gap-6 pt-6 border-t">
                <div className="flex items-center gap-2 text-gray-600">
                  <Heart className="w-5 h-5" />
                  <span>{post.views || 0} vistas</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Artículos relacionados</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => {
                const relCategory = getCategoryData(relatedPost.category_id);
                return (
                  <Card key={relatedPost.id} className="border-0 shadow-lg overflow-hidden group cursor-pointer hover:shadow-2xl transition-all">
                    <a href={`${createPageUrl('BlogPost')}?slug=${relatedPost.slug || relatedPost.id}`}>
                      <div className="relative h-40">
                        {relatedPost.featured_image ? (
                          <img
                            src={relatedPost.featured_image}
                            alt={relatedPost.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400 text-4xl">
                            📝
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        {relCategory && (
                          <Badge 
                            className="mb-2 text-white text-xs"
                            style={{ backgroundColor: relCategory.color }}
                          >
                            {relCategory.icon} {relCategory.name}
                          </Badge>
                        )}
                        <h3 className="font-bold text-gray-900 group-hover:text-[#15B46A] transition-colors line-clamp-2">
                          {relatedPost.title}
                        </h3>
                      </CardContent>
                    </a>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}