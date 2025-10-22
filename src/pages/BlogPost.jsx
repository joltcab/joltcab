import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calendar, User, Clock, Share2, Facebook, Twitter, 
  Linkedin, ArrowLeft, MessageCircle, Send, Loader2, Eye
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import moment from "moment";

export default function BlogPost() {
  const [slug, setSlug] = useState(null);
  const [comment, setComment] = useState({ user_name: '', user_email: '', content: '' });
  const [submittingComment, setSubmittingComment] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setSlug(urlParams.get('slug'));
  }, []);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['blogPosts', slug],
    queryFn: () => base44.entities.BlogPost.filter({ status: 'published' }),
    enabled: !!slug,
  });

  const post = posts.find(p => p.slug === slug);

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', post?.id],
    queryFn: () => base44.entities.Comment.filter({ post_id: post.id }, '-created_date'),
    enabled: !!post?.id,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: () => base44.entities.Tag.list(),
  });

  const { data: relatedPosts = [] } = useQuery({
    queryKey: ['relatedPosts', post?.category_id],
    queryFn: () => base44.entities.BlogPost.filter({ 
      status: 'published', 
      category_id: post.category_id 
    }),
    enabled: !!post?.category_id,
  });

  const createCommentMutation = useMutation({
    mutationFn: (data) => base44.entities.Comment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] });
      setComment({ user_name: '', user_email: '', content: '' });
      setSubmittingComment(false);
    },
  });

  const updateViewsMutation = useMutation({
    mutationFn: () => base44.entities.BlogPost.update(post.id, { 
      views: (post.views || 0) + 1 
    }),
  });

  useEffect(() => {
    if (post?.id) {
      updateViewsMutation.mutate();
    }
  }, [post?.id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.user_name || !comment.user_email || !comment.content) {
      alert('Please fill all fields');
      return;
    }

    setSubmittingComment(true);
    createCommentMutation.mutate({
      post_id: post.id,
      user_name: comment.user_name,
      user_email: comment.user_email,
      content: comment.content,
      status: 'approved', // Auto-approve for now
    });
  };

  const getCategoryInfo = (categoryId) => {
    return categories.find(c => c.id === categoryId);
  };

  const getTagInfo = (tagId) => {
    return tags.find(t => t.id === tagId);
  };

  const calculateReadTime = (content) => {
    const wordsPerMinute = 200;
    const words = content?.replace(/<[^>]*>/g, '').split(/\s+/).length || 0;
    return Math.ceil(words / wordsPerMinute);
  };

  const sharePost = (platform) => {
    const url = window.location.href;
    const text = post.title;
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    };

    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
  };

  if (isLoading || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  const category = getCategoryInfo(post.category_id);
  const postTags = post.tags?.map(tagId => getTagInfo(tagId)).filter(Boolean) || [];
  const related = relatedPosts.filter(p => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Button
              variant="ghost"
              className="text-white hover:bg-white/20 mb-6"
              onClick={() => window.location.href = createPageUrl('Blog')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog
            </Button>

            {category && (
              <Badge className="bg-white text-[#15B46A] mb-4">
                {category.icon} {category.name}
              </Badge>
            )}

            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-white/90">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {post.author_email}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {moment(post.created_date).format('MMMM DD, YYYY')}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                {calculateReadTime(post.content)} min read
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                {post.views || 0} views
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Image */}
        {post.featured_image && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-[400px] object-cover rounded-2xl shadow-2xl"
            />
          </motion.div>
        )}

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <article className="lg:col-span-3">
            <Card className="border-0 shadow-lg mb-8">
              <CardContent className="p-8">
                {/* Content */}
                <div 
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {/* Tags */}
                {postTags.length > 0 && (
                  <div className="mt-8 pt-8 border-t">
                    <h3 className="font-semibold text-gray-900 mb-4">Tags:</h3>
                    <div className="flex flex-wrap gap-2">
                      {postTags.map(tag => (
                        <Badge
                          key={tag.id}
                          style={{ backgroundColor: tag.color, color: '#fff' }}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comments Section */}
            {post.allow_comments && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <MessageCircle className="w-6 h-6 text-[#15B46A]" />
                    Comments ({comments.length})
                  </h3>

                  {/* Comment Form */}
                  <form onSubmit={handleCommentSubmit} className="mb-8 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Your Name *"
                        value={comment.user_name}
                        onChange={(e) => setComment(prev => ({ ...prev, user_name: e.target.value }))}
                        required
                      />
                      <Input
                        type="email"
                        placeholder="Your Email *"
                        value={comment.user_email}
                        onChange={(e) => setComment(prev => ({ ...prev, user_email: e.target.value }))}
                        required
                      />
                    </div>
                    <Textarea
                      placeholder="Write your comment..."
                      value={comment.content}
                      onChange={(e) => setComment(prev => ({ ...prev, content: e.target.value }))}
                      rows={4}
                      required
                    />
                    <Button
                      type="submit"
                      disabled={submittingComment}
                      className="bg-[#15B46A] hover:bg-[#0F9456]"
                    >
                      {submittingComment ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Post Comment
                    </Button>
                  </form>

                  {/* Comments List */}
                  <div className="space-y-6">
                    {comments.filter(c => c.status === 'approved').map(comment => (
                      <div key={comment.id} className="bg-gray-50 rounded-lg p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{comment.user_name}</h4>
                            <p className="text-sm text-gray-500">
                              {moment(comment.created_date).fromNow()}
                            </p>
                          </div>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Share */}
            <Card className="border-0 shadow-lg sticky top-8">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4 text-gray-900 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-[#15B46A]" />
                  Share
                </h3>
                <div className="space-y-3">
                  <Button
                    onClick={() => sharePost('facebook')}
                    className="w-full justify-start bg-[#1877F2] hover:bg-[#1877F2]/90"
                  >
                    <Facebook className="w-5 h-5 mr-2" />
                    Facebook
                  </Button>
                  <Button
                    onClick={() => sharePost('twitter')}
                    className="w-full justify-start bg-[#1DA1F2] hover:bg-[#1DA1F2]/90"
                  >
                    <Twitter className="w-5 h-5 mr-2" />
                    Twitter
                  </Button>
                  <Button
                    onClick={() => sharePost('linkedin')}
                    className="w-full justify-start bg-[#0A66C2] hover:bg-[#0A66C2]/90"
                  >
                    <Linkedin className="w-5 h-5 mr-2" />
                    LinkedIn
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Related Posts */}
            {related.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-4 text-gray-900">Related Posts</h3>
                  <div className="space-y-4">
                    {related.map(relatedPost => (
                      <div
                        key={relatedPost.id}
                        className="cursor-pointer group"
                        onClick={() => window.location.href = createPageUrl(`BlogPost?slug=${relatedPost.slug}`)}
                      >
                        <div className="flex gap-3">
                          {relatedPost.featured_image && (
                            <img
                              src={relatedPost.featured_image}
                              alt={relatedPost.title}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-gray-900 group-hover:text-[#15B46A] line-clamp-2 mb-1">
                              {relatedPost.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {moment(relatedPost.created_date).format('MMM DD, YYYY')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}